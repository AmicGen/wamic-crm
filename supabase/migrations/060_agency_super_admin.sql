-- Migration 060: Agency Super Admin & Multi-Tenant Management

CREATE TABLE IF NOT EXISTS public.platform_super_admins (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id)
);

ALTER TABLE public.platform_super_admins ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_super_admin(p_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.platform_super_admins
    WHERE user_id = p_user_id
  );
$$;

REVOKE ALL ON FUNCTION public.is_super_admin(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_super_admin(UUID) TO anon, authenticated, service_role;

CREATE POLICY "Super admins can read platform_super_admins"
  ON public.platform_super_admins FOR SELECT
  TO authenticated
  USING (public.is_super_admin(auth.uid()));

CREATE POLICY "Super admins can modify platform_super_admins"
  ON public.platform_super_admins FOR ALL
  TO authenticated
  USING (public.is_super_admin(auth.uid()))
  WITH CHECK (public.is_super_admin(auth.uid()));

-- Account lifecycle & suspension
ALTER TABLE public.accounts
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS suspended_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS suspension_reason TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'accounts_status_check'
  ) THEN
    ALTER TABLE public.accounts
      ADD CONSTRAINT accounts_status_check
      CHECK (status IN ('active', 'suspended', 'trial', 'cancelled'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_accounts_status ON public.accounts(status);

-- Platform audit logs for compliance & action history
CREATE TABLE IF NOT EXISTS public.platform_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES auth.users(id),
  target_account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.platform_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can view platform audit logs"
  ON public.platform_audit_logs FOR SELECT
  TO authenticated
  USING (public.is_super_admin(auth.uid()));

CREATE INDEX IF NOT EXISTS idx_platform_audit_logs_account
  ON public.platform_audit_logs(target_account_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_platform_audit_logs_created
  ON public.platform_audit_logs(created_at DESC);

-- RPC: Platform Global Overview Metrics
CREATE OR REPLACE FUNCTION public.get_platform_overview()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_res JSONB;
BEGIN
  IF NOT public.is_super_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Access denied: Super Admin privilege required' USING ERRCODE = '42501';
  END IF;

  SELECT jsonb_build_object(
    'totalAccounts', (SELECT count(*) FROM public.accounts),
    'activeAccounts', (SELECT count(*) FROM public.accounts WHERE status = 'active'),
    'suspendedAccounts', (SELECT count(*) FROM public.accounts WHERE status = 'suspended'),
    'totalUsers', (SELECT count(*) FROM public.profiles),
    'totalContacts', (SELECT count(*) FROM public.contacts),
    'totalMessages', (SELECT count(*) FROM public.messages),
    'connectedWhatsApp', (SELECT count(*) FROM public.whatsapp_config WHERE status = 'connected')
  ) INTO v_res;

  RETURN v_res;
END;
$$;

REVOKE ALL ON FUNCTION public.get_platform_overview() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_platform_overview() TO authenticated, service_role;

-- RPC: List Platform Tenants (Paginated, Searchable)
CREATE OR REPLACE FUNCTION public.list_platform_tenants(
  p_search TEXT DEFAULT NULL,
  p_status TEXT DEFAULT NULL,
  p_limit INT DEFAULT 20,
  p_offset INT DEFAULT 0
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total INT;
  v_tenants JSONB;
BEGIN
  IF NOT public.is_super_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Access denied: Super Admin privilege required' USING ERRCODE = '42501';
  END IF;

  SELECT count(*)
  INTO v_total
  FROM public.accounts a
  LEFT JOIN public.profiles o ON o.user_id = a.owner_user_id
  WHERE (p_status IS NULL OR a.status = p_status)
    AND (
      p_search IS NULL
      OR a.name ILIKE ('%' || p_search || '%')
      OR o.email ILIKE ('%' || p_search || '%')
      OR o.full_name ILIKE ('%' || p_search || '%')
    );

  SELECT COALESCE(jsonb_agg(sub), '[]'::jsonb)
  INTO v_tenants
  FROM (
    SELECT
      a.id,
      a.name,
      a.status,
      a.created_at,
      a.suspended_at,
      a.suspension_reason,
      o.user_id AS owner_id,
      o.full_name AS owner_name,
      o.email AS owner_email,
      (SELECT count(*) FROM public.profiles p WHERE p.account_id = a.id) AS member_count,
      (SELECT count(*) FROM public.contacts c WHERE c.account_id = a.id) AS contact_count,
      (SELECT count(*) FROM public.conversations cv WHERE cv.account_id = a.id) AS conversation_count,
      EXISTS (
        SELECT 1 FROM public.whatsapp_config w WHERE w.account_id = a.id AND w.status = 'connected'
      ) AS whatsapp_connected
    FROM public.accounts a
    LEFT JOIN public.profiles o ON o.user_id = a.owner_user_id
    WHERE (p_status IS NULL OR a.status = p_status)
      AND (
        p_search IS NULL
        OR a.name ILIKE ('%' || p_search || '%')
        OR o.email ILIKE ('%' || p_search || '%')
        OR o.full_name ILIKE ('%' || p_search || '%')
      )
    ORDER BY a.created_at DESC
    LIMIT LEAST(GREATEST(p_limit, 1), 100)
    OFFSET GREATEST(p_offset, 0)
  ) sub;

  RETURN jsonb_build_object(
    'total', v_total,
    'tenants', v_tenants,
    'limit', p_limit,
    'offset', p_offset
  );
END;
$$;

REVOKE ALL ON FUNCTION public.list_platform_tenants(TEXT, TEXT, INT, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_platform_tenants(TEXT, TEXT, INT, INT) TO authenticated, service_role;

-- RPC: Update Tenant Status (Activate / Suspend)
CREATE OR REPLACE FUNCTION public.update_tenant_status(
  p_account_id UUID,
  p_status TEXT,
  p_reason TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_old_status TEXT;
  v_account_name TEXT;
BEGIN
  IF NOT public.is_super_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Access denied: Super Admin privilege required' USING ERRCODE = '42501';
  END IF;

  IF p_status NOT IN ('active', 'suspended', 'trial', 'cancelled') THEN
    RAISE EXCEPTION 'Invalid status: %', p_status USING ERRCODE = '22023';
  END IF;

  SELECT status, name INTO v_old_status, v_account_name
  FROM public.accounts
  WHERE id = p_account_id
  FOR UPDATE;

  IF v_old_status IS NULL THEN
    RAISE EXCEPTION 'Account not found' USING ERRCODE = '22023';
  END IF;

  UPDATE public.accounts
  SET status = p_status,
      suspended_at = CASE WHEN p_status = 'suspended' THEN NOW() ELSE NULL END,
      suspension_reason = CASE WHEN p_status = 'suspended' THEN p_reason ELSE NULL END,
      updated_at = NOW()
  WHERE id = p_account_id;

  INSERT INTO public.platform_audit_logs (admin_id, target_account_id, action, details)
  VALUES (
    auth.uid(),
    p_account_id,
    'tenant_status_updated',
    jsonb_build_object(
      'account_name', v_account_name,
      'old_status', v_old_status,
      'new_status', p_status,
      'reason', p_reason
    )
  );

  RETURN jsonb_build_object(
    'success', true,
    'accountId', p_account_id,
    'status', p_status
  );
END;
$$;

REVOKE ALL ON FUNCTION public.update_tenant_status(UUID, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_tenant_status(UUID, TEXT, TEXT) TO authenticated, service_role;

-- Bootstrap any existing owner profiles into platform_super_admins
INSERT INTO public.platform_super_admins (user_id)
SELECT user_id FROM public.profiles
WHERE account_role = 'owner'
ON CONFLICT DO NOTHING;

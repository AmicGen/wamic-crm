-- Migration 061: Subscription & Pricing Engine (Monetization)

CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price_monthly NUMERIC(10, 2) NOT NULL,
  price_yearly NUMERIC(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  max_whatsapp_numbers INT NOT NULL DEFAULT 1,
  max_agents INT NOT NULL DEFAULT 2,
  max_broadcasts_monthly INT NOT NULL DEFAULT 1000,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active subscription plans"
  ON public.subscription_plans FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

CREATE POLICY "Super admins can manage subscription plans"
  ON public.subscription_plans FOR ALL
  TO authenticated
  USING (public.is_super_admin(auth.uid()))
  WITH CHECK (public.is_super_admin(auth.uid()));

-- Seed the 3 SaaS Tier Plans
INSERT INTO public.subscription_plans (
  id, name, description, price_monthly, price_yearly, currency,
  max_whatsapp_numbers, max_agents, max_broadcasts_monthly, features
) VALUES
  (
    'starter',
    'Starter',
    'Essential WhatsApp CRM for solo founders & small shops.',
    999.00,
    9999.00,
    'INR',
    1,
    2,
    1000,
    '["inbox", "contacts", "tags", "quick_replies", "basic_broadcasts"]'::jsonb
  ),
  (
    'pro',
    'Pro Growth',
    'For scaling teams needing AI auto-replies and sales pipelines.',
    2499.00,
    24999.00,
    'INR',
    2,
    5,
    -1,
    '["inbox", "contacts", "tags", "quick_replies", "kanban", "ai_reply", "unlimited_broadcasts", "export_csv"]'::jsonb
  ),
  (
    'agency',
    'Agency & Enterprise',
    'Full unconstrained power with visual flows, unlimited agents & custom branding.',
    4999.00,
    49999.00,
    'INR',
    -1,
    -1,
    -1,
    '["inbox", "contacts", "tags", "quick_replies", "kanban", "ai_reply", "unlimited_broadcasts", "flows", "white_label", "priority_support", "api_webhooks"]'::jsonb
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  price_monthly = EXCLUDED.price_monthly,
  price_yearly = EXCLUDED.price_yearly,
  max_whatsapp_numbers = EXCLUDED.max_whatsapp_numbers,
  max_agents = EXCLUDED.max_agents,
  max_broadcasts_monthly = EXCLUDED.max_broadcasts_monthly,
  features = EXCLUDED.features;

-- Account Subscriptions
CREATE TABLE IF NOT EXISTS public.account_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE UNIQUE,
  plan_id TEXT NOT NULL REFERENCES public.subscription_plans(id) DEFAULT 'starter',
  billing_cycle TEXT NOT NULL DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'yearly', 'lifetime')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'past_due', 'canceled', 'trialing')),
  current_period_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  current_period_end TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT false,
  payment_provider TEXT DEFAULT 'manual' CHECK (payment_provider IN ('razorpay', 'stripe', 'manual', 'cashfree')),
  provider_subscription_id TEXT,
  provider_customer_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.account_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view own account subscription"
  ON public.account_subscriptions FOR SELECT
  TO authenticated
  USING (
    is_account_member(account_id, 'viewer')
    OR public.is_super_admin(auth.uid())
  );

CREATE POLICY "Super admins can manage account subscriptions"
  ON public.account_subscriptions FOR ALL
  TO authenticated
  USING (public.is_super_admin(auth.uid()))
  WITH CHECK (public.is_super_admin(auth.uid()));

-- Payments Log
CREATE TABLE IF NOT EXISTS public.subscription_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL REFERENCES public.subscription_plans(id),
  amount NUMERIC(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL CHECK (status IN ('created', 'authorized', 'captured', 'refunded', 'failed')),
  payment_provider TEXT NOT NULL,
  provider_payment_id TEXT,
  provider_order_id TEXT,
  receipt_url TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.subscription_payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view own account payments"
  ON public.subscription_payments FOR SELECT
  TO authenticated
  USING (
    is_account_member(account_id, 'admin')
    OR public.is_super_admin(auth.uid())
  );

-- Backfill existing accounts into starter subscription
INSERT INTO public.account_subscriptions (account_id, plan_id, billing_cycle, status, current_period_end)
SELECT
  a.id,
  'starter',
  'monthly',
  'active',
  NOW() + INTERVAL '365 days'
FROM public.accounts a
ON CONFLICT (account_id) DO NOTHING;

-- Trigger to provision starter subscription on new account creation
CREATE OR REPLACE FUNCTION public.provision_account_subscription()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.account_subscriptions (
    account_id,
    plan_id,
    billing_cycle,
    status,
    current_period_end
  ) VALUES (
    NEW.id,
    'starter',
    'monthly',
    'active',
    NOW() + INTERVAL '30 days'
  )
  ON CONFLICT (account_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_provision_account_subscription'
  ) THEN
    CREATE TRIGGER trg_provision_account_subscription
      AFTER INSERT ON public.accounts
      FOR EACH ROW
      EXECUTE FUNCTION public.provision_account_subscription();
  END IF;
END $$;

-- RPC: Get Account Subscription & Real-time Usage Limits
CREATE OR REPLACE FUNCTION public.get_account_subscription_usage(p_account_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sub RECORD;
  v_plan RECORD;
  v_agents_count INT;
  v_wa_count INT;
  v_broadcast_count INT;
BEGIN
  IF NOT (is_account_member(p_account_id, 'viewer') OR public.is_super_admin(auth.uid())) THEN
    RAISE EXCEPTION 'Access denied' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_sub FROM public.account_subscriptions WHERE account_id = p_account_id;
  IF v_sub.id IS NULL THEN
    SELECT * INTO v_plan FROM public.subscription_plans WHERE id = 'starter';
  ELSE
    SELECT * INTO v_plan FROM public.subscription_plans WHERE id = v_sub.plan_id;
  END IF;

  SELECT count(*) INTO v_agents_count FROM public.profiles WHERE account_id = p_account_id;
  SELECT count(*) INTO v_wa_count FROM public.whatsapp_config WHERE account_id = p_account_id AND status = 'connected';
  SELECT COALESCE(sum(total_recipients), 0) INTO v_broadcast_count
  FROM public.broadcasts
  WHERE account_id = p_account_id
    AND created_at >= date_trunc('month', NOW());

  RETURN jsonb_build_object(
    'planId', v_plan.id,
    'planName', v_plan.name,
    'planDescription', v_plan.description,
    'priceMonthly', v_plan.price_monthly,
    'priceYearly', v_plan.price_yearly,
    'currency', v_plan.currency,
    'features', v_plan.features,
    'status', COALESCE(v_sub.status, 'active'),
    'billingCycle', COALESCE(v_sub.billing_cycle, 'monthly'),
    'currentPeriodStart', v_sub.current_period_start,
    'currentPeriodEnd', v_sub.current_period_end,
    'cancelAtPeriodEnd', COALESCE(v_sub.cancel_at_period_end, false),
    'paymentProvider', v_sub.payment_provider,
    'limits', jsonb_build_object(
      'maxAgents', v_plan.max_agents,
      'currentAgents', v_agents_count,
      'maxWhatsApp', v_plan.max_whatsapp_numbers,
      'currentWhatsApp', v_wa_count,
      'maxBroadcasts', v_plan.max_broadcasts_monthly,
      'currentBroadcasts', v_broadcast_count
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_account_subscription_usage(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_account_subscription_usage(UUID) TO authenticated, service_role;

-- RPC: Super Admin Direct Plan Assignment
CREATE OR REPLACE FUNCTION public.admin_update_account_plan(
  p_account_id UUID,
  p_plan_id TEXT,
  p_cycle TEXT DEFAULT 'monthly',
  p_status TEXT DEFAULT 'active',
  p_days INT DEFAULT 30
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_super_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Access denied: Super Admin required' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.subscription_plans WHERE id = p_plan_id) THEN
    RAISE EXCEPTION 'Invalid plan ID: %', p_plan_id USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.account_subscriptions (
    account_id,
    plan_id,
    billing_cycle,
    status,
    current_period_start,
    current_period_end,
    payment_provider,
    updated_at
  ) VALUES (
    p_account_id,
    p_plan_id,
    p_cycle,
    p_status,
    NOW(),
    NOW() + make_interval(days => p_days),
    'manual',
    NOW()
  )
  ON CONFLICT (account_id) DO UPDATE SET
    plan_id = EXCLUDED.plan_id,
    billing_cycle = EXCLUDED.billing_cycle,
    status = EXCLUDED.status,
    current_period_end = NOW() + make_interval(days => p_days),
    updated_at = NOW();

  INSERT INTO public.platform_audit_logs (admin_id, target_account_id, action, details)
  VALUES (
    auth.uid(),
    p_account_id,
    'subscription_plan_assigned',
    jsonb_build_object(
      'plan_id', p_plan_id,
      'billing_cycle', p_cycle,
      'duration_days', p_days
    )
  );

  RETURN jsonb_build_object('success', true, 'accountId', p_account_id, 'planId', p_plan_id);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_update_account_plan(UUID, TEXT, TEXT, TEXT, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_update_account_plan(UUID, TEXT, TEXT, TEXT, INT) TO authenticated, service_role;

-- Update list_platform_tenants to return plan info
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
      COALESCE(sub_p.id, 'starter') AS plan_id,
      COALESCE(sub_p.name, 'Starter Plan') AS plan_name,
      COALESCE(s.billing_cycle, 'monthly') AS billing_cycle,
      s.current_period_end,
      (SELECT count(*) FROM public.profiles p WHERE p.account_id = a.id) AS member_count,
      (SELECT count(*) FROM public.contacts c WHERE c.account_id = a.id) AS contact_count,
      (SELECT count(*) FROM public.conversations cv WHERE cv.account_id = a.id) AS conversation_count,
      EXISTS (
        SELECT 1 FROM public.whatsapp_config w WHERE w.account_id = a.id AND w.status = 'connected'
      ) AS whatsapp_connected
    FROM public.accounts a
    LEFT JOIN public.profiles o ON o.user_id = a.owner_user_id
    LEFT JOIN public.account_subscriptions s ON s.account_id = a.id
    LEFT JOIN public.subscription_plans sub_p ON sub_p.id = s.plan_id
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

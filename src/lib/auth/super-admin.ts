import { createClient } from "@/lib/supabase/server";
import { ForbiddenError, UnauthorizedError } from "./account";

export async function isCallerSuperAdmin(userId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await supabase.rpc("is_super_admin", { p_user_id: userId });
  return Boolean(data);
}

export async function requireSuperAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new UnauthorizedError();
  }

  const { data: isSuper, error: rpcErr } = await supabase.rpc("is_super_admin", {
    p_user_id: user.id,
  });

  if (rpcErr || !isSuper) {
    throw new ForbiddenError("Super Admin privileges required to access this resource.");
  }

  return { supabase, user, userId: user.id };
}

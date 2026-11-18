import { createClient } from "@/lib/supabase/server";
import { ForbiddenError, UnauthorizedError } from "./account";

export async function isCallerSuperAdmin(userId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_super_admin")
    .eq("user_id", userId)
    .maybeSingle();

  if (profile?.is_super_admin) return true;

  const { data: rpcData, error: rpcErr } = await supabase.rpc("is_super_admin", {
    p_user_id: userId,
  });
  if (!rpcErr && Boolean(rpcData)) return true;

  return false;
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

  const isSuper = await isCallerSuperAdmin(user.id);

  if (!isSuper) {
    throw new ForbiddenError("Super Admin privileges required to access this resource.");
  }

  return { supabase, user, userId: user.id };
}

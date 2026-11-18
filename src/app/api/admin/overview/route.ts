import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/super-admin";
import { toErrorResponse } from "@/lib/auth/account";

export async function GET() {
  try {
    const { supabase } = await requireSuperAdmin();

    const { data, error } = await supabase.rpc("get_platform_overview");

    if (error) {
      console.error("[GET /api/admin/overview] RPC error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (err) {
    return toErrorResponse(err);
  }
}

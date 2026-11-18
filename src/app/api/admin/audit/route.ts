import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/super-admin";
import { toErrorResponse } from "@/lib/auth/account";

export async function GET(request: NextRequest) {
  try {
    const { supabase } = await requireSuperAdmin();
    const { searchParams } = new URL(request.url);

    const limit = parseInt(searchParams.get("limit") || "50", 10);

    const { data, error } = await supabase
      .from("platform_audit_logs")
      .select(`
        id,
        action,
        details,
        created_at,
        admin_id,
        target_account_id,
        admin:profiles!platform_audit_logs_admin_id_fkey(full_name, email),
        target_account:accounts!platform_audit_logs_target_account_id_fkey(name)
      `)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("[GET /api/admin/audit] error:", error);
      // Fallback query without joins in case of schema relationship cache warmup
      const { data: rawLogs, error: rawErr } = await supabase
        .from("platform_audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (rawErr) {
        return NextResponse.json({ error: rawErr.message }, { status: 500 });
      }
      return NextResponse.json({ logs: rawLogs });
    }

    return NextResponse.json({ logs: data });
  } catch (err) {
    return toErrorResponse(err);
  }
}

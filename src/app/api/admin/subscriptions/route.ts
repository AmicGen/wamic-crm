import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/super-admin";
import { toErrorResponse } from "@/lib/auth/account";

export async function POST(request: NextRequest) {
  try {
    const { supabase } = await requireSuperAdmin();
    const body = await request.json();
    const { accountId, planId, billingCycle = "monthly", status = "active", days = 30 } = body;

    if (!accountId || !planId) {
      return NextResponse.json({ error: "Missing accountId or planId" }, { status: 400 });
    }

    const { data, error } = await supabase.rpc("admin_update_account_plan", {
      p_account_id: accountId,
      p_plan_id: planId,
      p_cycle: billingCycle,
      p_status: status,
      p_days: parseInt(days, 10) || 30,
    });

    if (error) {
      console.error("[POST /api/admin/subscriptions] error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (err) {
    return toErrorResponse(err);
  }
}

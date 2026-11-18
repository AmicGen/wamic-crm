import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/super-admin";
import { toErrorResponse } from "@/lib/auth/account";

export async function GET(request: NextRequest) {
  try {
    const { supabase } = await requireSuperAdmin();
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || null;
    const status = searchParams.get("status") || null;
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const offset = parseInt(searchParams.get("offset") || "0", 10);

    const { data, error } = await supabase.rpc("list_platform_tenants", {
      p_search: search,
      p_status: status,
      p_limit: limit,
      p_offset: offset,
    });

    if (error) {
      console.error("[GET /api/admin/tenants] RPC error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { supabase } = await requireSuperAdmin();
    const body = await request.json();

    const { accountId, status, reason } = body;

    if (!accountId || typeof accountId !== "string") {
      return NextResponse.json({ error: "Missing or invalid accountId" }, { status: 400 });
    }

    if (!["active", "suspended", "trial", "cancelled"].includes(status)) {
      return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
    }

    const { data, error } = await supabase.rpc("update_tenant_status", {
      p_account_id: accountId,
      p_status: status,
      p_reason: reason || null,
    });

    if (error) {
      console.error("[PATCH /api/admin/tenants] RPC error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (err) {
    return toErrorResponse(err);
  }
}

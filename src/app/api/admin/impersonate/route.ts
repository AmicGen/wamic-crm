import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { requireSuperAdmin } from "@/lib/auth/super-admin";
import { toErrorResponse } from "@/lib/auth/account";

const COOKIE_NAME = "wamic_impersonate_account";

export async function GET() {
  try {
    await requireSuperAdmin();
    const cookieStore = await cookies();
    const impersonatedId = cookieStore.get(COOKIE_NAME)?.value || null;

    return NextResponse.json({
      isImpersonating: Boolean(impersonatedId),
      impersonatedAccountId: impersonatedId,
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase } = await requireSuperAdmin();
    const body = await request.json();
    const { accountId } = body;

    if (!accountId || typeof accountId !== "string") {
      return NextResponse.json({ error: "Missing or invalid accountId" }, { status: 400 });
    }

    const { data: targetAccount, error } = await supabase
      .from("accounts")
      .select("id, name")
      .eq("id", accountId)
      .maybeSingle();

    if (error || !targetAccount) {
      return NextResponse.json({ error: "Target account not found" }, { status: 404 });
    }

    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, accountId, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 4, // 4 hours
    });

    return NextResponse.json({
      success: true,
      impersonatedAccountId: accountId,
      accountName: targetAccount.name,
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE() {
  try {
    await requireSuperAdmin();
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);

    return NextResponse.json({ success: true, isImpersonating: false });
  } catch (err) {
    return toErrorResponse(err);
  }
}

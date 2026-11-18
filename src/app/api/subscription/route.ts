import { NextResponse } from "next/server";
import { getCurrentAccount, toErrorResponse } from "@/lib/auth/account";
import { getSubscriptionUsage } from "@/lib/subscription/guard";

export async function GET() {
  try {
    const ctx = await getCurrentAccount();
    const usage = await getSubscriptionUsage(ctx.accountId);

    if (!usage) {
      return NextResponse.json(
        { error: "Could not load subscription details" },
        { status: 500 }
      );
    }

    return NextResponse.json(usage);
  } catch (err) {
    return toErrorResponse(err);
  }
}

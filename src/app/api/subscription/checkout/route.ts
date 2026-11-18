import { NextRequest, NextResponse } from "next/server";
import { getCurrentAccount, toErrorResponse } from "@/lib/auth/account";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const ctx = await getCurrentAccount();
    const body = await request.json();
    const { planId, billingCycle = "monthly" } = body;

    if (!planId) {
      return NextResponse.json({ error: "Missing planId" }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: plan, error } = await supabase
      .from("subscription_plans")
      .select("*")
      .eq("id", planId)
      .eq("is_active", true)
      .single();

    if (error || !plan) {
      return NextResponse.json({ error: "Selected plan does not exist" }, { status: 404 });
    }

    const price = billingCycle === "yearly" ? Number(plan.price_yearly) : Number(plan.price_monthly);
    const amountInPaise = Math.round(price * 100);

    const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
    const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

    // Real Razorpay API Call if configured
    if (razorpayKeyId && razorpayKeySecret) {
      const authHeader = "Basic " + Buffer.from(`${razorpayKeyId}:${razorpayKeySecret}`).toString("base64");
      const orderRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency: plan.currency || "INR",
          receipt: `rcpt_${ctx.accountId.slice(0, 8)}_${Date.now()}`,
          notes: {
            accountId: ctx.accountId,
            planId: plan.id,
            billingCycle,
          },
        }),
      });

      if (!orderRes.ok) {
        const errData = await orderRes.json();
        console.error("[Razorpay Order Error]:", errData);
        return NextResponse.json({ error: "Failed to create payment order" }, { status: 502 });
      }

      const orderData = await orderRes.json();
      return NextResponse.json({
        provider: "razorpay",
        orderId: orderData.id,
        amount: orderData.amount,
        currency: orderData.currency,
        keyId: razorpayKeyId,
        planName: plan.name,
      });
    }

    // Demo/Sandbox fallback order for instant testing
    const demoOrderId = `order_demo_${Date.now()}`;
    return NextResponse.json({
      provider: "razorpay_demo",
      orderId: demoOrderId,
      amount: amountInPaise,
      currency: plan.currency || "INR",
      keyId: "rzp_test_placeholder",
      planName: plan.name,
      isDemo: true,
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}

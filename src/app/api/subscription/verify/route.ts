import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentAccount, toErrorResponse } from "@/lib/auth/account";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const ctx = await getCurrentAccount();
    const body = await request.json();
    const {
      planId,
      billingCycle = "monthly",
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      isDemo = false,
    } = body;

    const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

    // Cryptographic Signature Verification if live secret is configured
    if (!isDemo && razorpayKeySecret) {
      const generatedSignature = crypto
        .createHmac("sha256", razorpayKeySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      if (generatedSignature !== razorpay_signature) {
        return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
      }
    }

    const supabase = await createClient();

    // Fetch plan details to calculate period
    const { data: plan, error: planErr } = await supabase
      .from("subscription_plans")
      .select("*")
      .eq("id", planId)
      .single();

    if (planErr || !plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    const durationDays = billingCycle === "yearly" ? 365 : 30;
    const price = billingCycle === "yearly" ? Number(plan.price_yearly) : Number(plan.price_monthly);

    // Update account subscription
    const { error: subErr } = await supabase
      .from("account_subscriptions")
      .upsert({
        account_id: ctx.accountId,
        plan_id: planId,
        billing_cycle: billingCycle,
        status: "active",
        current_period_start: new Date().toISOString(),
        current_period_end: new Date(Date.now() + durationDays * 86400 * 1000).toISOString(),
        payment_provider: isDemo ? "manual" : "razorpay",
        provider_subscription_id: razorpay_order_id,
        updated_at: new Date().toISOString(),
      });

    if (subErr) {
      console.error("[Subscription Update Error]:", subErr);
      return NextResponse.json({ error: "Failed to update subscription" }, { status: 500 });
    }

    // Record payment receipt log
    await supabase.from("subscription_payments").insert({
      account_id: ctx.accountId,
      plan_id: planId,
      amount: price,
      currency: plan.currency || "INR",
      status: "captured",
      payment_provider: isDemo ? "manual" : "razorpay",
      provider_payment_id: razorpay_payment_id || `pay_${Date.now()}`,
      provider_order_id: razorpay_order_id || `order_${Date.now()}`,
      metadata: { billingCycle, verifiedAt: new Date().toISOString(), isDemo },
    });

    return NextResponse.json({
      success: true,
      planName: plan.name,
      billingCycle,
      status: "active",
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}

"use client";

import { useEffect, useState } from "react";
import { Check, X, Sparkles, Shield, Zap, ArrowRight } from "lucide-react";
import { SubscriptionPlan } from "@/lib/subscription/types";

interface UpgradeModalProps {
  currentPlanId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function UpgradeModal({
  currentPlanId,
  isOpen,
  onClose,
  onSuccess,
}: UpgradeModalProps) {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [loading, setLoading] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    fetch("/api/subscription/plans")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.plans) setPlans(data.plans);
      })
      .catch((err) => console.error("Error fetching plans:", err));
  }, [isOpen]);

  const handleSelectPlan = async (plan: SubscriptionPlan) => {
    if (plan.id === currentPlanId) return;
    setSelectedPlanId(plan.id);
    setLoading(true);

    try {
      const res = await fetch("/api/subscription/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: plan.id, billingCycle }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Failed to create checkout order");
        setLoading(false);
        return;
      }

      const checkoutData = await res.json();

      // If Razorpay SDK is available and key is configured
      if (!checkoutData.isDemo && typeof window !== "undefined" && (window as any).Razorpay) {
        const options = {
          key: checkoutData.keyId,
          amount: checkoutData.amount,
          currency: checkoutData.currency,
          name: "Wamic by AmicGen",
          description: `${checkoutData.planName} Plan (${billingCycle})`,
          order_id: checkoutData.orderId,
          handler: async function (response: any) {
            const verifyRes = await fetch("/api/subscription/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                planId: plan.id,
                billingCycle,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            if (verifyRes.ok) {
              alert(`🎉 Successfully upgraded to ${plan.name}!`);
              onSuccess();
              onClose();
            } else {
              alert("Payment verification failed. Please contact support.");
            }
          },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } else {
        // Direct sandbox confirmation for instant setup & demo
        const confirmPay = confirm(
          `[Wamic Checkout]\n\nPlan: ${plan.name} (${billingCycle})\nAmount: ₹${
            billingCycle === "yearly" ? plan.price_yearly : plan.price_monthly
          }\n\nProceed with activation?`
        );
        if (confirmPay) {
          const verifyRes = await fetch("/api/subscription/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              planId: plan.id,
              billingCycle,
              razorpay_order_id: checkoutData.orderId,
              isDemo: true,
            }),
          });
          if (verifyRes.ok) {
            alert(`🎉 Successfully activated ${plan.name}!`);
            onSuccess();
            onClose();
          }
        }
      }
    } catch (err) {
      console.error("Checkout error:", err);
      alert("Error processing checkout");
    } finally {
      setLoading(false);
      setSelectedPlanId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl relative space-y-6">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Title */}
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Sparkles className="h-3.5 w-3.5" />
            Flexible SaaS Pricing
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Upgrade Your Wamic Plan
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Scale your WhatsApp customer relationships with unlimited broadcasts, AI bots, and team agents.
          </p>

          {/* Billing Cycle Toggle */}
          <div className="pt-3 flex items-center justify-center gap-3">
            <span
              className={`text-xs font-semibold ${
                billingCycle === "monthly" ? "text-white" : "text-slate-400"
              }`}
            >
              Monthly
            </span>
            <button
              onClick={() =>
                setBillingCycle((prev) => (prev === "monthly" ? "yearly" : "monthly"))
              }
              className="relative inline-flex h-6 w-11 items-center rounded-full bg-slate-800 border border-slate-700 transition"
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-emerald-500 transition ${
                  billingCycle === "yearly" ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
            <span
              className={`text-xs font-semibold flex items-center gap-1.5 ${
                billingCycle === "yearly" ? "text-white" : "text-slate-400"
              }`}
            >
              Yearly
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                Save 17%
              </span>
            </span>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {plans.map((plan) => {
            const isCurrent = plan.id === currentPlanId;
            const isPro = plan.id === "pro";
            const price = billingCycle === "yearly" ? plan.price_yearly : plan.price_monthly;

            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl p-5 flex flex-col justify-between transition border ${
                  isPro
                    ? "bg-gradient-to-b from-slate-900 via-slate-900 to-emerald-950/30 border-emerald-500/40 shadow-xl shadow-emerald-950/20"
                    : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                }`}
              >
                {isPro && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[10px] uppercase font-bold tracking-wider px-3 py-0.5 rounded-full shadow-md">
                    Most Popular
                  </span>
                )}

                <div className="space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-white">{plan.name}</h3>
                    <p className="text-xs text-slate-400 mt-1 min-h-[32px]">
                      {plan.description}
                    </p>
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl sm:text-3xl font-extrabold text-white">
                      ₹{Number(price).toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-400">
                      /{billingCycle === "yearly" ? "year" : "month"}
                    </span>
                  </div>

                  <div className="space-y-2 border-t border-slate-800/80 pt-3 text-xs">
                    <div className="flex items-center gap-2 text-slate-300">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>
                        {plan.max_whatsapp_numbers === -1
                          ? "Unlimited WhatsApp Numbers"
                          : `${plan.max_whatsapp_numbers} WhatsApp Number`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-300">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>
                        {plan.max_agents === -1
                          ? "Unlimited Team Agents"
                          : `${plan.max_agents} Team Agents`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-300">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>
                        {plan.max_broadcasts_monthly === -1
                          ? "Unlimited Broadcasts"
                          : `${plan.max_broadcasts_monthly.toLocaleString()} Broadcasts / mo`}
                      </span>
                    </div>

                    {plan.features.includes("ai_reply") && (
                      <div className="flex items-center gap-2 text-slate-300">
                        <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        <span>AI Auto-Reply Assistant</span>
                      </div>
                    )}

                    {plan.features.includes("flows") && (
                      <div className="flex items-center gap-2 text-slate-300">
                        <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        <span>Visual No-Code Flow Builder</span>
                      </div>
                    )}

                    {plan.features.includes("white_label") && (
                      <div className="flex items-center gap-2 text-slate-300">
                        <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        <span>Custom Branding & Priority Webhooks</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-6">
                  {isCurrent ? (
                    <button
                      disabled
                      className="w-full py-2.5 rounded-xl text-xs font-semibold bg-slate-800 text-slate-400 cursor-not-allowed"
                    >
                      Current Active Plan
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSelectPlan(plan)}
                      disabled={loading}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md ${
                        isPro
                          ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/30"
                          : "bg-slate-800 hover:bg-slate-700 text-white"
                      } disabled:opacity-50`}
                    >
                      {loading && selectedPlanId === plan.id ? (
                        "Processing..."
                      ) : (
                        <>
                          Upgrade to {plan.name}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-6 pt-2 text-[11px] text-slate-500 border-t border-slate-800/80">
          <span className="flex items-center gap-1">
            <Shield className="h-3.5 w-3.5 text-emerald-500" />
            256-bit Encrypted Checkout
          </span>
          <span className="flex items-center gap-1">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            Instant Activation
          </span>
          <span>GST Invoices Available</span>
        </div>
      </div>
    </div>
  );
}

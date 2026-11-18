"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Users,
  PhoneCall,
  Radio,
  ArrowUpRight,
  Sparkles,
  Calendar,
  RefreshCw,
} from "lucide-react";
import { AccountSubscriptionUsage } from "@/lib/subscription/types";
import { UpgradeModal } from "./upgrade-modal";

export function SubscriptionPanel() {
  const [usage, setUsage] = useState<AccountSubscriptionUsage | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);

  const fetchUsage = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/subscription");
      if (res.ok) {
        const data = await res.json();
        setUsage(data);
      }
    } catch (err) {
      console.error("Failed to load subscription usage:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsage();
  }, []);

  if (loading && !usage) {
    return (
      <div className="flex h-64 items-center justify-center">
        <RefreshCw className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  const limits = usage?.limits;
  const isUnlimited = (val: number | undefined) => val === -1;

  const agentPct = limits && !isUnlimited(limits.maxAgents)
    ? Math.min(100, Math.round((limits.currentAgents / limits.maxAgents) * 100))
    : 10;

  const waPct = limits && !isUnlimited(limits.maxWhatsApp)
    ? Math.min(100, Math.round((limits.currentWhatsApp / limits.maxWhatsApp) * 100))
    : 10;

  const broadcastPct = limits && !isUnlimited(limits.maxBroadcasts)
    ? Math.min(100, Math.round((limits.currentBroadcasts / limits.maxBroadcasts) * 100))
    : 5;

  return (
    <div className="space-y-6">
      {/* Current Plan Card */}
      <div className="bg-gradient-to-br from-primary/[0.08] via-card to-primary/[0.03] border border-primary/20 rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden dark:from-primary/[0.12] dark:via-card dark:to-primary/[0.04] dark:border-primary/20 dark:shadow-xl">
        {/* Soft decorative background glow */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-primary/15 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="text-xs uppercase font-bold tracking-wider px-3 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/25">
                Current Plan
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground dark:text-slate-400">
                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                Active Subscription
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground dark:text-white tracking-tight">
              {usage?.planName || "Starter Plan"}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground dark:text-slate-400 max-w-lg">
              {usage?.planDescription || "Essential WhatsApp CRM features."}
            </p>
            {usage?.currentPeriodEnd && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground dark:text-slate-400 pt-1">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground/70 dark:text-slate-500" />
                <span>Renews on {new Date(usage.currentPeriodEnd).toLocaleDateString()}</span>
                <span>•</span>
                <span className="capitalize">{usage.billingCycle} Billing</span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:items-end gap-3 shrink-0">
            <div className="text-left sm:text-right">
              <div className="text-2xl sm:text-3xl font-black text-foreground dark:text-white">
                ₹{Number(usage?.billingCycle === "yearly" ? usage?.priceYearly : usage?.priceMonthly || 999).toLocaleString()}
              </div>
              <span className="text-xs text-muted-foreground dark:text-slate-400">
                /{usage?.billingCycle === "yearly" ? "year" : "month"}
              </span>
            </div>
            <button
              onClick={() => setIsUpgradeOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-primary hover:bg-primary-hover text-primary-foreground shadow-md shadow-primary/20 transition active:scale-[0.98]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Upgrade Plan
            </button>
          </div>
        </div>
      </div>

      {/* Plan Limits & Consumption Metrics */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-6">
        <div>
          <h3 className="text-base font-bold text-foreground">Usage & Quotas</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Your real-time consumption against your active tier limits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Team Agents Limit */}
          <div className="space-y-2 p-4 rounded-xl bg-muted/40 border border-border">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-blue-500" />
                Team Agents
              </span>
              <span className="text-muted-foreground font-mono">
                {limits?.currentAgents} / {isUnlimited(limits?.maxAgents) ? "∞" : limits?.maxAgents}
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
              <div
                className="bg-blue-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${agentPct}%` }}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              {isUnlimited(limits?.maxAgents)
                ? "Unlimited agent seats allowed"
                : `${(limits?.maxAgents ?? 2) - (limits?.currentAgents ?? 0)} seats remaining`}
            </p>
          </div>

          {/* WhatsApp Numbers */}
          <div className="space-y-2 p-4 rounded-xl bg-muted/40 border border-border">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground flex items-center gap-1.5">
                <PhoneCall className="h-3.5 w-3.5 text-primary" />
                WhatsApp Numbers
              </span>
              <span className="text-muted-foreground font-mono">
                {limits?.currentWhatsApp} / {isUnlimited(limits?.maxWhatsApp) ? "∞" : limits?.maxWhatsApp}
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
              <div
                className="bg-primary h-full rounded-full transition-all duration-500"
                style={{ width: `${waPct}%` }}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              {isUnlimited(limits?.maxWhatsApp)
                ? "Multiple WhatsApp numbers supported"
                : "Single WhatsApp business number"}
            </p>
          </div>

          {/* Monthly Broadcasts */}
          <div className="space-y-2 p-4 rounded-xl bg-muted/40 border border-border">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground flex items-center gap-1.5">
                <Radio className="h-3.5 w-3.5 text-purple-500" />
                Monthly Broadcasts
              </span>
              <span className="text-muted-foreground font-mono">
                {limits?.currentBroadcasts} /{" "}
                {isUnlimited(limits?.maxBroadcasts)
                  ? "∞"
                  : limits?.maxBroadcasts?.toLocaleString()}
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
              <div
                className="bg-purple-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${broadcastPct}%` }}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              {isUnlimited(limits?.maxBroadcasts)
                ? "Unlimited broadcast campaigns"
                : "Resets on the 1st of every month"}
            </p>
          </div>
        </div>
      </div>

      {/* Upgrade Modal */}
      <UpgradeModal
        currentPlanId={usage?.planId || "starter"}
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        onSuccess={fetchUsage}
      />
    </div>
  );
}

"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Filter,
  LogIn,
  Ban,
  CheckCircle,
  AlertTriangle,
  Building2,
  Users,
  RefreshCw,
  X,
  PhoneCall,
  Calendar,
  CreditCard,
  Sparkles,
  Shield,
  Info,
  Copy,
  ExternalLink,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

interface Tenant {
  id: string;
  name: string;
  status: "active" | "suspended" | "trial" | "cancelled";
  created_at: string;
  suspended_at: string | null;
  suspension_reason: string | null;
  owner_id: string | null;
  owner_name: string | null;
  owner_email: string | null;
  member_count: number;
  contact_count: number;
  conversation_count: number;
  whatsapp_connected: boolean;
  plan_id?: string;
  plan_name?: string;
  billing_cycle?: string;
  current_period_end?: string | null;
}

export default function TenantsPage() {
  const router = useRouter();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [planFilter, setPlanFilter] = useState<string>("all");
  const [impersonatingId, setImpersonatingId] = useState<string | null>(null);

  // Inspector / Dossier Modal
  const [inspectTenant, setInspectTenant] = useState<Tenant | null>(null);

  // Status Action Modal State
  const [actionModalTenant, setActionModalTenant] = useState<Tenant | null>(null);
  const [targetStatus, setTargetStatus] = useState<"active" | "suspended">("active");
  const [reason, setReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Plan Assignment Modal State
  const [planModalTenant, setPlanModalTenant] = useState<Tenant | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("pro");
  const [selectedCycle, setSelectedCycle] = useState<"monthly" | "yearly">("monthly");
  const [selectedDays, setSelectedDays] = useState<number>(30);
  const [selectedSubStatus, setSelectedSubStatus] = useState<"active" | "trial">("active");
  const [planLoading, setPlanLoading] = useState(false);

  const fetchTenants = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);
      params.set("limit", "100");

      const res = await fetch(`/api/admin/tenants?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setTenants(data.tenants || []);
        setTotal(data.total || 0);
      }
    } catch (err) {
      console.error("Failed to fetch tenants:", err);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTenants();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchTenants]);

  // Client-side plan filter
  const filteredTenants = useMemo(() => {
    if (planFilter === "all") return tenants;
    return tenants.filter((t) => t.plan_id === planFilter);
  }, [tenants, planFilter]);

  // Quick stats
  const activeCount = useMemo(() => tenants.filter((t) => t.status === "active").length, [tenants]);
  const suspendedCount = useMemo(() => tenants.filter((t) => t.status === "suspended").length, [tenants]);
  const waCount = useMemo(() => tenants.filter((t) => t.whatsapp_connected).length, [tenants]);

  // Impersonate (Login as Client)
  const handleImpersonate = async (tenant: Tenant) => {
    if (!confirm(`Switch to "${tenant.name}" workspace as Super Admin?`)) {
      return;
    }
    setImpersonatingId(tenant.id);
    try {
      const res = await fetch("/api/admin/impersonate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountId: tenant.id }),
      });

      if (res.ok) {
        window.location.href = "/dashboard";
      } else {
        const err = await res.json();
        alert(err.error || "Failed to switch workspace");
        setImpersonatingId(null);
      }
    } catch (err) {
      console.error("Impersonation error:", err);
      alert("Error switching workspace");
      setImpersonatingId(null);
    }
  };

  // Open Status Modal (Suspend / Activate)
  const openStatusModal = (tenant: Tenant, newStatus: "active" | "suspended") => {
    setActionModalTenant(tenant);
    setTargetStatus(newStatus);
    setReason(newStatus === "suspended" ? "Payment overdue or policy review." : "");
  };

  // Confirm Status Update
  const handleUpdateStatus = async () => {
    if (!actionModalTenant) return;
    setActionLoading(true);
    try {
      const res = await fetch("/api/admin/tenants", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: actionModalTenant.id,
          status: targetStatus,
          reason: targetStatus === "suspended" ? reason : null,
        }),
      });

      if (res.ok) {
        setActionModalTenant(null);
        fetchTenants();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to update tenant status");
      }
    } catch (err) {
      console.error("Failed to update status:", err);
      alert("Error updating status");
    } finally {
      setActionLoading(false);
    }
  };

  // Open Plan Modal
  const openPlanModal = (tenant: Tenant) => {
    setPlanModalTenant(tenant);
    setSelectedPlanId(tenant.plan_id || "pro");
    setSelectedCycle((tenant.billing_cycle as "monthly" | "yearly") || "monthly");
    setSelectedDays(30);
    setSelectedSubStatus("active");
  };

  // Confirm Plan Update
  const handleUpdatePlan = async () => {
    if (!planModalTenant) return;
    setPlanLoading(true);
    try {
      const res = await fetch("/api/admin/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: planModalTenant.id,
          planId: selectedPlanId,
          billingCycle: selectedCycle,
          status: selectedSubStatus,
          days: selectedDays,
        }),
      });

      if (res.ok) {
        setPlanModalTenant(null);
        fetchTenants();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to update subscription plan");
      }
    } catch (err) {
      console.error("Failed to update plan:", err);
      alert("Error updating plan");
    } finally {
      setPlanLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Overview */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
            Client Businesses
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {total} Total Workspaces
            </span>
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Enterprise multi-tenant directory. Manage client subscriptions, toggle access controls, or impersonate for dedicated customer support.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search business or owner..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          {/* Status Filter Tabs */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs font-semibold">
            <button
              onClick={() => setStatusFilter("all")}
              className={`px-3 py-1 rounded-lg transition ${
                statusFilter === "all"
                  ? "bg-slate-800 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter("active")}
              className={`px-3 py-1 rounded-lg transition ${
                statusFilter === "active"
                  ? "bg-emerald-600/20 text-emerald-300 shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Active ({activeCount})
            </button>
            <button
              onClick={() => setStatusFilter("suspended")}
              className={`px-3 py-1 rounded-lg transition ${
                statusFilter === "suspended"
                  ? "bg-red-600/20 text-red-300 shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Suspended ({suspendedCount})
            </button>
          </div>

          <button
            onClick={fetchTenants}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition"
            title="Refresh"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Plan Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-slate-500 font-semibold uppercase text-[10px] tracking-wider pr-1">
          Plan Filter:
        </span>
        {[
          { id: "all", label: "All Tiers" },
          { id: "starter", label: "Starter (₹999)" },
          { id: "pro", label: "Pro (₹2,499)" },
          { id: "agency", label: "Agency (₹4,999)" },
        ].map((p) => (
          <button
            key={p.id}
            onClick={() => setPlanFilter(p.id)}
            className={`px-3 py-1 rounded-lg font-semibold transition border ${
              planFilter === p.id
                ? "bg-purple-600/20 border-purple-500/50 text-purple-300 shadow-sm"
                : "bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Tenants Table */}
      <div className="bg-slate-900/70 border border-slate-800/80 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider bg-slate-950/60 font-semibold">
                <th className="py-4 px-4 font-semibold">Workspace</th>
                <th className="py-4 px-4 font-semibold">Owner</th>
                <th className="py-4 px-4 font-semibold">Created</th>
                <th className="py-4 px-4 font-semibold">Team & Contacts</th>
                <th className="py-4 px-4 font-semibold">WhatsApp</th>
                <th className="py-4 px-4 font-semibold">Plan</th>
                <th className="py-4 px-4 font-semibold">Status</th>
                <th className="py-4 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredTenants.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-14 text-slate-500 text-xs">
                    {loading ? "Loading clients..." : "No client businesses match your criteria."}
                  </td>
                </tr>
              ) : (
                filteredTenants.map((tenant) => (
                  <tr key={tenant.id} className="hover:bg-slate-800/30 transition">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setInspectTenant(tenant)}
                          className="h-9 w-9 rounded-xl bg-gradient-to-br from-slate-800 to-slate-850 border border-slate-700/80 flex items-center justify-center font-bold text-white shrink-0 hover:border-emerald-500/50 transition shadow-sm"
                          title="Click to view dossier"
                        >
                          {tenant.name.slice(0, 1).toUpperCase()}
                        </button>
                        <div className="flex flex-col">
                          <button
                            onClick={() => setInspectTenant(tenant)}
                            className="font-bold text-white text-sm hover:text-emerald-400 text-left transition"
                          >
                            {tenant.name}
                          </button>
                          <span className="text-[10px] font-mono text-slate-500">
                            {tenant.id.slice(0, 8)}...
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex flex-col">
                        <span className="text-slate-200 text-xs font-semibold">
                          {tenant.owner_name || "—"}
                        </span>
                        <span className="text-slate-400 text-[11px]">
                          {tenant.owner_email || "No email"}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-xs text-slate-400">
                      {new Date(tenant.created_at).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>

                    <td className="py-4 px-4 text-xs text-slate-300">
                      <div className="font-medium">{tenant.member_count} team members</div>
                      <div className="text-[11px] text-slate-400">
                        {tenant.contact_count} contacts • {tenant.conversation_count} chats
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      {tenant.whatsapp_connected ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Connected
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800/80 border border-slate-700 text-slate-400">
                          Not Setup
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex flex-col gap-1 items-start">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            tenant.plan_id === "agency"
                              ? "bg-purple-500/15 text-purple-300 border border-purple-500/30"
                              : tenant.plan_id === "pro"
                              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                              : "bg-blue-500/15 text-blue-300 border border-blue-500/30"
                          }`}
                        >
                          <CreditCard className="h-3 w-3" />
                          {tenant.plan_name || "Starter Plan"}
                        </span>
                        {tenant.current_period_end && (
                          <span className="text-[10px] text-slate-500 font-medium">
                            Expires: {new Date(tenant.current_period_end).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      {tenant.status === "active" ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                          Active
                        </span>
                      ) : (
                        <div className="flex flex-col gap-0.5">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-500/10 text-red-300 border border-red-500/30">
                            Suspended
                          </span>
                          {tenant.suspension_reason && (
                            <span className="text-[10px] text-red-400/80 italic max-w-[120px] truncate" title={tenant.suspension_reason}>
                              {tenant.suspension_reason}
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Change Plan button */}
                        <button
                          onClick={() => openPlanModal(tenant)}
                          className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-purple-600/10 border border-purple-500/30 text-purple-400 hover:bg-purple-600 hover:text-white transition shadow-sm"
                          title="Assign or change plan"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Plan
                        </button>

                        {/* Impersonate button */}
                        <button
                          onClick={() => handleImpersonate(tenant)}
                          disabled={impersonatingId === tenant.id}
                          className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-emerald-600/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-600 hover:text-white transition shadow-sm disabled:opacity-50"
                          title="Open workspace as this client"
                        >
                          <LogIn className="h-3.5 w-3.5" />
                          {impersonatingId === tenant.id ? "Entering..." : "Login As"}
                        </button>

                        {/* Suspend / Activate toggle */}
                        {tenant.status === "active" ? (
                          <button
                            onClick={() => openStatusModal(tenant, "suspended")}
                            className="flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition"
                            title="Suspend client access"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            Suspend
                          </button>
                        ) : (
                          <button
                            onClick={() => openStatusModal(tenant, "active")}
                            className="flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-xl border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-white transition"
                            title="Reactivate client access"
                          >
                            <CheckCircle className="h-3.5 w-3.5" />
                            Activate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Workspace Dossier Inspector Modal */}
      {inspectTenant && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center font-bold text-white text-base">
                  {inspectTenant.name.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">{inspectTenant.name}</h3>
                  <p className="text-xs text-slate-400">Workspace Dossier & Telemetry</p>
                </div>
              </div>
              <button
                onClick={() => setInspectTenant(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Workspace ID</span>
                <p className="font-mono text-slate-300 truncate" title={inspectTenant.id}>
                  {inspectTenant.id}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Account Status</span>
                <p className="font-bold text-white capitalize">{inspectTenant.status}</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Owner Name</span>
                <p className="font-semibold text-slate-200">{inspectTenant.owner_name || "—"}</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Owner Email</span>
                <p className="text-slate-300 truncate" title={inspectTenant.owner_email || ""}>
                  {inspectTenant.owner_email || "No email linked"}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Active Plan</span>
                <p className="font-bold text-purple-400">{inspectTenant.plan_name || "Starter Plan"}</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Renewal Date</span>
                <p className="text-slate-300">
                  {inspectTenant.current_period_end
                    ? new Date(inspectTenant.current_period_end).toLocaleDateString()
                    : "Standard Cycle"}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-emerald-400" />
                <span className="text-slate-300">
                  <strong>{inspectTenant.member_count}</strong> Agents •{" "}
                  <strong>{inspectTenant.contact_count}</strong> Contacts •{" "}
                  <strong>{inspectTenant.conversation_count}</strong> Conversations
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setInspectTenant(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setInspectTenant(null);
                  handleImpersonate(inspectTenant);
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/50"
              >
                <LogIn className="h-3.5 w-3.5" />
                Login as this Client
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Suspend / Activate Modal */}
      {actionModalTenant && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                {targetStatus === "suspended" ? (
                  <>
                    <Ban className="h-5 w-5 text-red-400" />
                    Suspend Client Account
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-5 w-5 text-emerald-400" />
                    Reactivate Client Account
                  </>
                )}
              </h3>
              <button
                onClick={() => setActionModalTenant(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-sm text-slate-300">
              Are you sure you want to {targetStatus === "suspended" ? "suspend" : "reactivate"}{" "}
              <strong className="text-white">{actionModalTenant.name}</strong>?
            </p>

            {targetStatus === "suspended" && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400">
                  Suspension Reason (Logged in Audit Trail):
                </label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Non-payment, subscription expired, or terms review."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-red-500"
                />
                <p className="text-[11px] text-slate-400">
                  Suspended accounts are locked from dashboard and cannot send/receive WhatsApp chats.
                </p>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setActionModalTenant(null)}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateStatus}
                disabled={actionLoading}
                className={`px-4 py-2 rounded-xl text-xs font-bold text-white transition shadow-lg ${
                  targetStatus === "suspended"
                    ? "bg-red-600 hover:bg-red-500 shadow-red-900/30"
                    : "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/30"
                } disabled:opacity-50`}
              >
                {actionLoading
                  ? "Processing..."
                  : targetStatus === "suspended"
                  ? "Confirm Suspension"
                  : "Confirm Activation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Super Admin Assign Plan Modal */}
      {planModalTenant && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Assign Subscription Plan</h3>
                  <p className="text-xs text-slate-400">
                    Workspace: <strong className="text-slate-200">{planModalTenant.name}</strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPlanModalTenant(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Plan Tier Selection */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">
                Select Subscription Tier:
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  {
                    id: "starter",
                    name: "Starter",
                    price: "₹999/mo",
                    agents: "2 Agents",
                    numbers: "1 Number",
                  },
                  {
                    id: "pro",
                    name: "Pro",
                    price: "₹2,499/mo",
                    agents: "5 Agents",
                    numbers: "2 Numbers",
                  },
                  {
                    id: "agency",
                    name: "Agency",
                    price: "₹4,999/mo",
                    agents: "Unlimited",
                    numbers: "Unlimited",
                  },
                ].map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                      selectedPlanId === plan.id
                        ? "bg-purple-600/15 border-purple-500 text-white shadow-sm ring-1 ring-purple-500/30"
                        : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span className="text-xs font-bold text-white">{plan.name}</span>
                    <span className="text-[11px] text-purple-400 font-semibold mt-1">
                      {plan.price}
                    </span>
                    <span className="text-[10px] text-slate-500 mt-2">
                      {plan.agents} • {plan.numbers}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Billing Cycle & Validity Days */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Billing Cycle:</label>
                <select
                  value={selectedCycle}
                  onChange={(e) => setSelectedCycle(e.target.value as "monthly" | "yearly")}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="monthly">Monthly Cycle</option>
                  <option value="yearly">Yearly Cycle (Annual)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Duration (Days):</label>
                <select
                  value={selectedDays}
                  onChange={(e) => setSelectedDays(parseInt(e.target.value, 10))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  <option value={14}>14 Days (Trial)</option>
                  <option value={30}>30 Days (1 Month)</option>
                  <option value={90}>90 Days (Quarterly)</option>
                  <option value={180}>180 Days (Half-Year)</option>
                  <option value={365}>365 Days (1 Year)</option>
                  <option value={3650}>10 Years (Lifetime)</option>
                </select>
              </div>
            </div>

            {/* Status Option */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Subscription Status:</label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="radio"
                    name="subStatus"
                    value="active"
                    checked={selectedSubStatus === "active"}
                    onChange={() => setSelectedSubStatus("active")}
                    className="accent-purple-500"
                  />
                  <span>Active (Paid Access)</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="radio"
                    name="subStatus"
                    value="trial"
                    checked={selectedSubStatus === "trial"}
                    onChange={() => setSelectedSubStatus("trial")}
                    className="accent-purple-500"
                  />
                  <span>Trial (Testing Mode)</span>
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setPlanModalTenant(null)}
                disabled={planLoading}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUpdatePlan}
                disabled={planLoading}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 shadow-lg shadow-purple-900/30 transition disabled:opacity-50"
              >
                <Shield className="h-4 w-4" />
                {planLoading ? "Assigning..." : "Assign & Activate Plan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

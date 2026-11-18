"use client";

import { useEffect, useState, useMemo } from "react";
import {
  FileText,
  RefreshCw,
  Shield,
  Clock,
  LogIn,
  AlertTriangle,
  Sparkles,
  ChevronDown,
  ChevronRight,
  User,
  Building2,
  Code2,
} from "lucide-react";

interface AuditLog {
  id: string;
  action: string;
  details: any;
  created_at: string;
  admin_id: string;
  target_account_id: string | null;
  admin?: { full_name: string | null; email: string | null } | null;
  target_account?: { name: string } | null;
}

export default function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState<string>("all");
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/audit?limit=100");
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs || []);
      }
    } catch (err) {
      console.error("Failed to load audit logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = useMemo(() => {
    if (filterAction === "all") return logs;
    return logs.filter((log) => log.action === filterAction);
  }, [logs, filterAction]);

  const renderActionBadge = (action: string) => {
    switch (action) {
      case "impersonate_start":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/10 text-blue-300 border border-blue-500/25">
            <LogIn className="h-3 w-3" />
            Impersonation
          </span>
        );
      case "tenant_status_updated":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/25">
            <AlertTriangle className="h-3 w-3" />
            Status Toggle
          </span>
        );
      case "subscription_plan_assigned":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-500/10 text-purple-300 border border-purple-500/25">
            <Sparkles className="h-3 w-3" />
            Plan Assigned
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
            {action}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Filter Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
            Platform Audit Trail
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
              Immutable Ledger
            </span>
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Enterprise compliance log recording all Super Admin actions, workspace impersonations, and subscription modifications.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Action Filter Pills */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs font-semibold">
            <button
              onClick={() => setFilterAction("all")}
              className={`px-3 py-1 rounded-lg transition ${
                filterAction === "all"
                  ? "bg-slate-800 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              All Events
            </button>
            <button
              onClick={() => setFilterAction("impersonate_start")}
              className={`px-3 py-1 rounded-lg transition ${
                filterAction === "impersonate_start"
                  ? "bg-blue-600/20 text-blue-300 shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Impersonations
            </button>
            <button
              onClick={() => setFilterAction("subscription_plan_assigned")}
              className={`px-3 py-1 rounded-lg transition ${
                filterAction === "subscription_plan_assigned"
                  ? "bg-purple-600/20 text-purple-300 shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Plan Updates
            </button>
            <button
              onClick={() => setFilterAction("tenant_status_updated")}
              className={`px-3 py-1 rounded-lg transition ${
                filterAction === "tenant_status_updated"
                  ? "bg-amber-600/20 text-amber-300 shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Status Changes
            </button>
          </div>

          <button
            onClick={fetchLogs}
            disabled={loading}
            className="flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-slate-900/70 border border-slate-800/80 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider bg-slate-950/60 font-semibold">
                <th className="py-4 px-4 font-semibold">Timestamp</th>
                <th className="py-4 px-4 font-semibold">Super Admin</th>
                <th className="py-4 px-4 font-semibold">Action</th>
                <th className="py-4 px-4 font-semibold">Target Business</th>
                <th className="py-4 px-4 font-semibold">Metadata / Reason</th>
                <th className="py-4 px-4 font-semibold text-right">Raw JSON</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-14 text-slate-500 text-xs">
                    {loading ? "Loading audit events..." : "No audit events recorded yet."}
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const isExpanded = expandedRowId === log.id;
                  return (
                    <tr key={log.id} className="hover:bg-slate-800/30 transition text-xs">
                      <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 font-medium">
                          <Clock className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                          {new Date(log.created_at).toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          })}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-300 shrink-0">
                            SA
                          </div>
                          <span className="text-slate-200 font-semibold truncate max-w-[140px]">
                            {log.admin?.full_name || log.admin?.email || "Super Admin"}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">{renderActionBadge(log.action)}</td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                          <span className="font-semibold text-white">
                            {log.target_account?.name || "System Global"}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-slate-300">
                        {log.details?.reason ? (
                          <span className="italic text-slate-300">
                            &quot;{log.details.reason}&quot;
                          </span>
                        ) : log.details?.plan_id ? (
                          <span className="text-purple-300 font-medium">
                            Assigned {log.details.plan_id.toUpperCase()} ({log.details.billing_cycle})
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setExpandedRowId(isExpanded ? null : log.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition font-mono text-[10px]"
                        >
                          <Code2 className="h-3 w-3 text-slate-400" />
                          {isExpanded ? "Hide" : "Inspect"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Expanded JSON Inspector Modal */}
      {expandedRowId && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Code2 className="h-4 w-4 text-purple-400" />
                Raw Audit Event Payload
              </h3>
              <button
                onClick={() => setExpandedRowId(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto max-h-96">
              {JSON.stringify(
                logs.find((l) => l.id === expandedRowId)?.details ?? {},
                null,
                2
              )}
            </pre>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setExpandedRowId(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-750 text-white"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

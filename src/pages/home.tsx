import { useState } from "react"

import { AnalyticsTable } from "~/components/analytics-table"
import { useAnalyticsData } from "~/hooks/use-analytics-data"
import { useAnalyticsWebSocket } from "~/hooks/use-analytics-web-socket"
import type { RBACConfig, Tenant } from "~/types"

const TENANTS: Tenant[] = [
  { id: "tenant-a", name: "Enterprise Premium Inc" },
  { id: "tenant-b", name: "Global Logistics Corp" },
  { id: "tenant-c", name: "Apex Media Group" },
]

// Phase 6 Compliant RBAC Map (Simulating varying privilege profiles)
const SAMPLE_RBAC_ROLE: RBACConfig = {
  visibleColumns: ["id", "name", "revenue", "users", "region"],
  // Tip: Remove 'revenue' from array to verify dynamic column hiding in action!
}

export default function Home() {
  const [selectedTenant, setSelectedTenant] = useState<Tenant>(TENANTS[0])

  // Custom execution layers
  const { data, isLoading, isError, patchRowData } = useAnalyticsData(
    selectedTenant.id,
  )
  const { status: wsStatus } = useAnalyticsWebSocket({
    tenantId: selectedTenant.id,
    onMessage: patchRowData,
  })

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 p-8 flex flex-col gap-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Tenant Analytics Workspace
          </h1>
          <p className="text-sm text-slate-400">
            High-frequency real-time matrix visualization dashboard
          </p>
        </div>

        <div className="flex items-center gap-4">
          <label
            htmlFor="tenant-select"
            className="text-xs font-semibold uppercase text-slate-400 tracking-wider"
          >
            Active Workspace:
          </label>
          <select
            id="tenant-select"
            className="bg-slate-900 border border-slate-800 text-sm font-medium rounded-lg p-2.5 outline-none focus:border-emerald-500 text-slate-200 transition-all"
            value={selectedTenant.id}
            onChange={(e) => {
              const nextTenant = TENANTS.find((t) => t.id === e.target.value)
              if (nextTenant) setSelectedTenant(nextTenant)
            }}
          >
            {TENANTS.map((tenant) => (
              <option key={tenant.id} value={tenant.id}>
                {tenant.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Dynamic Stale/Status Banners */}
      {wsStatus !== "connected" && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between transition-all duration-300 animate-pulse ${
            wsStatus === "reconnecting"
              ? "bg-amber-950/40 border-amber-800/80 text-amber-300"
              : "bg-rose-950/40 border-rose-800/80 text-rose-300"
          }`}
        >
          <div className="flex items-center gap-3 text-sm">
            <span>⚠</span>
            <span className="font-medium">
              {wsStatus === "reconnecting"
                ? "Network interruption caught. Re-establishing secure pipe..."
                : "Data link severed. Displayed grid metrics are now stale."}
            </span>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 bg-slate-950/60 rounded">
            {wsStatus}
          </span>
        </div>
      )}

      {/* Core Body Container */}
      <main className="flex-1">
        {isLoading ? (
          <div className="h-150 w-full flex items-center justify-center border border-dashed border-slate-800 rounded-xl bg-slate-900/20">
            <div className="flex flex-col items-center gap-2">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-500" />
              <p className="text-xs text-slate-500 font-mono mt-2">
                Loading core layout models...
              </p>
            </div>
          </div>
        ) : isError ? (
          <div className="h-150 w-full flex items-center justify-center border border-rose-900/50 rounded-xl bg-rose-950/10 text-rose-400 text-sm">
            Fatal system failure retrieving analytics datasets.
          </div>
        ) : (
          <AnalyticsTable data={data || []} rbacConfig={SAMPLE_RBAC_ROLE} />
        )}
      </main>
    </div>
  )
}

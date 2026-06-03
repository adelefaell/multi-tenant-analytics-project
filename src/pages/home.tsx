import { useState } from "react"

import { AnalyticsTable } from "../components/analytics-table"
import type { RBACPreset } from "../components/rbac-role-switcher"
import {
  RBAC_PRESETS,
  RBACRoleSwitcher,
} from "../components/rbac-role-switcher"
import { StaleBanner } from "../components/stale-banner"
import { TenantSwitcher } from "../components/tenant-switcher"
import { useAnalyticsData } from "../hooks/use-analytics-data"
import { useAnalyticsWebSocket } from "../hooks/use-analytics-web-socket"
import type { Tenant } from "../types"

const TENANTS: Tenant[] = [
  { id: "tenant-a", name: "Tenant A" },
  { id: "tenant-b", name: "Tenant B" },
  { id: "tenant-c", name: "Tenant C" },
]

export default function Dashboard() {
  const [tenant, setTenant] = useState<Tenant>(TENANTS[0])
  const [rbacPreset, setRbacPreset] = useState<RBACPreset>(RBAC_PRESETS[0])

  const { data, isLoading, isError, patchRow } = useAnalyticsData(tenant.id)

  const { status: wsStatus } = useAnalyticsWebSocket({
    tenantId: tenant.id,
    onMessage: patchRow,
  })

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1">
            <h1 className="text-lg font-semibold text-gray-900">
              Analytics Dashboard
            </h1>
            <p className="text-sm text-gray-500">
              Multi-tenant · Real-time · Virtualized
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <TenantSwitcher
              tenants={TENANTS}
              selected={tenant}
              onChange={(next) => setTenant(next)}
            />
            <RBACRoleSwitcher active={rbacPreset} onChange={setRbacPreset} />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 flex flex-col gap-4">
        <StaleBanner status={wsStatus} />

        {isLoading && (
          <div className="border border-gray-200 rounded-lg bg-white px-6 py-16 text-center text-gray-500 text-sm">
            Loading data for <strong>{tenant.name}</strong>...
          </div>
        )}

        {isError && (
          <div className="border border-red-200 rounded-lg bg-red-50 px-6 py-16 text-center text-red-600 text-sm">
            Failed to load analytics data. Please try switching tenants.
          </div>
        )}

        {!isLoading && !isError && (
          <AnalyticsTable data={data ?? []} rbacConfig={rbacPreset.config} />
        )}
      </main>
    </div>
  )
}

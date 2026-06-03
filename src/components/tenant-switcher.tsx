import type { Tenant } from "../types"

interface Props {
  tenants: Tenant[]
  selected: Tenant
  onChange: (tenant: Tenant) => void
}

export function TenantSwitcher({ tenants, selected, onChange }: Props) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="tenant-select" className="text-sm text-gray-600">
        Tenant:
      </label>
      <select
        id="tenant-select"
        value={selected.id}
        onChange={(e) => {
          const next = tenants.find((t) => t.id === e.target.value)
          if (next) onChange(next)
        }}
        className="text-sm border border-gray-300 rounded px-2 py-1.5 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {tenants.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
    </div>
  )
}

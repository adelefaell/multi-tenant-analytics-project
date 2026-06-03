import type { RBACConfig } from "../types"

export interface RBACPreset {
  label: string
  role: string
  config: RBACConfig
}

export const RBAC_PRESETS: RBACPreset[] = [
  {
    label: "Admin",
    role: "admin",
    config: { visibleColumns: ["id", "name", "revenue", "users", "region"] },
  },
  {
    label: "Manager",
    role: "manager",
    config: { visibleColumns: ["id", "name", "revenue", "region"] },
  },
  {
    label: "Viewer",
    role: "viewer",
    config: { visibleColumns: ["id", "name", "region"] },
  },
]

interface Props {
  active: RBACPreset
  onChange: (preset: RBACPreset) => void
}

export function RBACRoleSwitcher({ active, onChange }: Props) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-600">Role:</span>
      <div className="flex gap-1">
        {RBAC_PRESETS.map((preset) => (
          <button
            key={preset.role}
            type="button"
            onClick={() => onChange(preset)}
            className={`px-3 py-1 text-sm rounded border cursor-pointer ${
              preset.role === active.role
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export interface Tenant {
  id: string
  name: string
}

export interface AnalyticsRow {
  id: string
  name: string
  revenue: number
  users: number
  region: "US" | "EU" | "APAC" | "LATAM"
}

export interface RBACConfig {
  visibleColumns: string[]
}

export type ConnectionStatus = "connected" | "disconnected" | "reconnecting"

import type { AnalyticsRow } from "../types"

export const REGIONS: AnalyticsRow["region"][] = ["US", "EU", "APAC", "LATAM"]
const COMPANY_SUFFIXES = ["Corp", "Inc", "Group", "LLC", "Solutions"]
const FIRST_NAMES = [
  "Acme",
  "Apex",
  "Nova",
  "Quantum",
  "Horizon",
  "Vertex",
  "Zentih",
]

export const generateMockData = (count: number): AnalyticsRow[] => {
  return Array.from({ length: count }, (_, i) => {
    const name = `${FIRST_NAMES[i % FIRST_NAMES.length]} ${COMPANY_SUFFIXES[i % COMPANY_SUFFIXES.length]} #${i + 1}`
    return {
      id: `row-${i + 1}`,
      name,
      revenue: Math.floor(Math.random() * 500000) + 10000,
      users: Math.floor(Math.random() * 20000) + 100,
      region: REGIONS[i % REGIONS.length],
    }
  })
}

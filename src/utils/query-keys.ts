export const QueryKeys = {
  Analytics: () => ["analytics"],
  AnalyticsTenant: (tenantId: string) => ["analytics", tenantId],
} as const

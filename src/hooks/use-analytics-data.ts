import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback } from "react"

import type { AnalyticsRow } from "../types"
import { generateMockData } from "../utils/mock-data"
import { QueryKeys } from "../utils/query-keys"

// Simulates a slow network fetch with abort support
// _tenantId would be used to build the real API URL example /api/${_tenantId}/analytics
function fetchAnalytics(
  _tenantId: string,
  signal: AbortSignal,
): Promise<AnalyticsRow[]> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      return reject(new DOMException("Aborted", "AbortError"))
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort) // Clean up listener on success
      resolve(generateMockData(10000))
    }, 1200)

    function onAbort() {
      clearTimeout(timer)
      reject(new DOMException("Aborted", "AbortError"))
    }

    signal.addEventListener("abort", onAbort)
  })
}

export function useAnalyticsData(tenantId: string) {
  const queryClient = useQueryClient()

  const query = useQuery<AnalyticsRow[]>({
    queryKey: QueryKeys.AnalyticsTenant(tenantId),
    queryFn: ({ signal }) => fetchAnalytics(tenantId, signal),
    staleTime: Infinity,
  })

  const patchRow = useCallback(
    (update: { id: string; revenue: number; users: number }) => {
      queryClient.setQueryData<AnalyticsRow[]>(
        QueryKeys.AnalyticsTenant(tenantId),
        (old) => {
          if (!old) return old
          return old.map((row) =>
            row.id === update.id ? { ...row, ...update } : row,
          )
        },
      )
    },
    [queryClient, tenantId],
  )

  return { ...query, patchRow }
}

import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback } from "react"

import { QueryKeys } from "~/utils/query-keys"

import type { AnalyticsRow } from "../types"
import { generateMockData } from "../utils/mock-data"

const delay = (ms: number, signal?: AbortSignal) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(new DOMException("Aborted", "AbortError"))
    })
  })

export const useAnalyticsData = (tenantId: string) => {
  const queryClient = useQueryClient()

  const query = useQuery<AnalyticsRow[]>({
    queryKey: QueryKeys.AnalyticsTenant(tenantId),
    queryFn: async ({ signal }) => {
      await delay(1200, signal)
      return generateMockData(10000)
    },
    staleTime: Infinity,
  })

  const patchRowData = useCallback(
    (updatedRow: { id: string; revenue: number; users: number }) => {
      queryClient.setQueryData<AnalyticsRow[]>(
        QueryKeys.AnalyticsTenant(tenantId),
        (oldData) => {
          if (!oldData) return oldData

          return oldData.map((row) =>
            row.id === updatedRow.id
              ? { ...row, revenue: updatedRow.revenue, users: updatedRow.users }
              : row,
          )
        },
      )
    },
    [queryClient, tenantId],
  )

  return { ...query, patchRowData }
}

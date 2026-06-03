import {
  type ColumnDef,
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"
import { useMemo, useRef } from "react"
import { useSearchParams } from "react-router"

import { REGIONS } from "~/utils/mock-data"

import type { AnalyticsRow, RBACConfig } from "../types"

interface Props {
  data: AnalyticsRow[]
  rbacConfig: RBACConfig
}

export function AnalyticsTable({ data, rbacConfig }: Props) {
  const [searchParams, setSearchParams] = useSearchParams()
  const tableContainerRef = useRef<HTMLDivElement>(null)

  const sorting = useMemo<SortingState>(() => {
    const raw = searchParams.get("sort")
    if (!raw) return []
    return raw.split(",").map((s) => {
      const [id, dir] = s.split(":")
      return { id, desc: dir === "desc" }
    })
  }, [searchParams])

  function updateSort(
    updater: SortingState | ((prev: SortingState) => SortingState),
  ) {
    const next = typeof updater === "function" ? updater(sorting) : updater
    const params = new URLSearchParams(searchParams)
    if (next.length === 0) {
      params.delete("sort")
    } else {
      params.set(
        "sort",
        next.map((s) => `${s.id}:${s.desc ? "desc" : "asc"}`).join(","),
      )
    }
    setSearchParams(params)
  }

  const regionFilter = searchParams.get("region") ?? ""

  const columnFilters = useMemo<ColumnFiltersState>(() => {
    if (!regionFilter) return []
    return [{ id: "region", value: regionFilter }]
  }, [regionFilter])

  function updateRegion(region: string) {
    const params = new URLSearchParams(searchParams)
    if (!region) {
      params.delete("region")
    } else {
      params.set("region", region)
    }
    setSearchParams(params)
  }

  const allColumns = useMemo<ColumnDef<AnalyticsRow>[]>(
    () => [
      { accessorKey: "id", header: "ID", size: 80 },
      { accessorKey: "name", header: "Company", size: 220 },
      {
        accessorKey: "revenue",
        header: "Revenue",
        size: 140,
        cell: (info) => `$${(info.getValue() as number).toLocaleString()}`,
      },
      {
        accessorKey: "users",
        header: "Users",
        size: 120,
        cell: (info) => (info.getValue() as number).toLocaleString(),
      },
      {
        accessorKey: "region",
        header: "Region",
        size: 100,
        filterFn: "equals",
      },
    ],
    [],
  )

  const columns = useMemo(
    () =>
      allColumns.filter((col) => {
        const key = ("accessorKey" in col ? col.accessorKey : col.id) as string
        return rbacConfig.visibleColumns.includes(key)
      }),
    [allColumns, rbacConfig],
  )

  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnFilters },
    onSortingChange: updateSort,
    onColumnFiltersChange: () => {},
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  const { rows } = table.getRowModel()

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => tableContainerRef.current,
    estimateSize: () => 40,
    overscan: 10,
  })

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-200 bg-gray-50">
        <span className="text-sm text-gray-500 mr-1">Region:</span>
        <button
          type="button"
          onClick={() => updateRegion("")}
          className={`px-2.5 py-1 text-xs rounded border cursor-pointer ${
            !regionFilter
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
          }`}
        >
          All
        </button>
        {REGIONS.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => updateRegion(r)}
            className={`px-2.5 py-1 text-xs rounded border cursor-pointer ${
              regionFilter === r
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
            }`}
          >
            {r}
          </button>
        ))}
        <span className="ml-auto text-xs text-gray-400">
          {rows.length.toLocaleString()} rows
        </span>
      </div>

      <div
        ref={tableContainerRef}
        className="overflow-auto"
        style={{ height: 560 }}
      >
        <div className="min-w-full">
          <div className="sticky top-0 bg-gray-100 border-b border-gray-200 z-10 flex">
            {table.getHeaderGroups().map((hg) =>
              hg.headers.map((header) => {
                const sorted = header.column.getIsSorted()
                const sortIdx = table
                  .getState()
                  .sorting.findIndex((s) => s.id === header.column.id)

                return (
                  <button
                    key={header.id}
                    type="button"
                    style={{ width: header.getSize() }}
                    onClick={header.column.getToggleSortingHandler()}
                    className="flex items-center gap-1 px-3 py-2.5 text-xs font-semibold text-gray-600 uppercase tracking-wide text-left select-none hover:bg-gray-200 cursor-pointer"
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                    {sorted && (
                      <span className="text-blue-600 font-bold">
                        {sorted === "asc" ? "↑" : "↓"}
                        <sup className="text-gray-400 ml-0.5">
                          {sortIdx + 1}
                        </sup>
                      </span>
                    )}
                  </button>
                )
              }),
            )}
          </div>

          <div
            style={{ height: virtualizer.getTotalSize(), position: "relative" }}
          >
            {virtualizer.getVirtualItems().map((vRow) => {
              const row = rows[vRow.index]
              return (
                <div
                  key={row.id}
                  ref={virtualizer.measureElement}
                  data-index={vRow.index}
                  style={{
                    position: "absolute",
                    top: 0,
                    transform: `translateY(${vRow.start}px)`,
                    width: "100%",
                  }}
                  className={`flex border-b border-gray-100 ${vRow.index % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-blue-50`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <div
                      key={cell.id}
                      style={{ width: cell.column.getSize() }}
                      className="px-3 py-2.5 text-sm text-gray-700 truncate flex items-center"
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 text-xs text-gray-400 flex justify-between">
        <span>
          Showing {virtualizer.getVirtualItems().length} of{" "}
          {rows.length.toLocaleString()} rows (virtualized)
        </span>
        <span>Total dataset: {data.length.toLocaleString()} records</span>
      </div>
    </div>
  )
}

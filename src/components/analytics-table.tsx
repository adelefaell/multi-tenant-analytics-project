import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"
import type React from "react"
import { useMemo, useRef } from "react"
import { useSearchParams } from "react-router"

import type { AnalyticsRow, RBACConfig } from "../types"

interface AnalyticsTableProps {
  data: AnalyticsRow[]
  rbacConfig: RBACConfig
}

export const AnalyticsTable: React.FC<AnalyticsTableProps> = ({
  data,
  rbacConfig,
}) => {
  const [searchParams, setSearchParams] = useSearchParams()
  const parentRef = useRef<HTMLDivElement>(null)

  const sorting = useMemo<SortingState>(() => {
    const sortParam = searchParams.get("sort")
    if (!sortParam) return []
    return sortParam.split(",").map((item) => {
      const [id, desc] = item.split(":")
      return { id, desc: desc === "desc" }
    })
  }, [searchParams])

  const setSortingInUrl = (
    updaterOrValue: SortingState | ((old: SortingState) => SortingState),
  ) => {
    const newSorting =
      typeof updaterOrValue === "function"
        ? updaterOrValue(sorting)
        : updaterOrValue
    if (newSorting.length === 0) {
      searchParams.delete("sort")
    } else {
      const sortString = newSorting
        .map((s) => `${s.id}:${s.desc ? "desc" : "asc"}`)
        .join(",")
      searchParams.set("sort", sortString)
    }
    setSearchParams(searchParams)
  }

  const allColumns = useMemo<ColumnDef<AnalyticsRow>[]>(
    () => [
      { accessorKey: "id", header: "ID", size: 80 },
      { accessorKey: "name", header: "Company Name", size: 220 },
      {
        accessorKey: "revenue",
        header: "Revenue",
        size: 160,
        cell: (info) => `$${(info.getValue() as number).toLocaleString()}`,
      },
      {
        accessorKey: "users",
        header: "Active Users",
        size: 140,
        cell: (info) => (info.getValue() as number).toLocaleString(),
      },
      { accessorKey: "region", header: "Region", size: 120 },
    ],
    [],
  )

  const columns = useMemo(() => {
    return allColumns.filter((col) => {
      const colId = ("accessorKey" in col ? col.accessorKey : col.id) as string
      return colId && rbacConfig.visibleColumns.includes(colId)
    })
  }, [allColumns, rbacConfig])

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSortingInUrl,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  const { rows } = table.getRowModel()

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 45,
    overscan: 15,
  })

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 rounded-xl border border-slate-800 shadow-2xl overflow-hidden">
      <div
        ref={parentRef}
        className="overflow-auto relative h-150 border border-slate-800"
      >
        <div className="w-full min-w-max text-left border-collapse block">
          <div className="sticky top-0 bg-slate-950 z-10 shadow-md block">
            {table.getHeaderGroups().map((headerGroup) => (
              <div
                key={headerGroup.id}
                className="flex w-full border-b border-slate-800"
              >
                {headerGroup.headers.map((header) => {
                  const sortState = header.column.getIsSorted()
                  const sortIndex = table
                    .getState()
                    .sorting.findIndex((s) => s.id === header.column.id)

                  return (
                    <button
                      key={header.id}
                      className="p-4 text-xs font-semibold uppercase tracking-wider text-slate-400 cursor-pointer hover:bg-slate-800 transition-colors select-none box-border flex items-center"
                      style={{ width: header.getSize() }}
                      onClick={header.column.getToggleSortingHandler()}
                      type="button"
                    >
                      <div className="flex items-center gap-2">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}

                        {sortState && (
                          <span className="text-emerald-400 font-bold">
                            {sortState === "desc" ? " ↓" : " ↑"}
                            <span className="text-[10px] ml-0.5 px-1 py-0.2 bg-slate-800 text-slate-400 rounded">
                              {sortIndex + 1}
                            </span>
                          </span>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            ))}
          </div>

          <div
            className="block"
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              position: "relative",
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const row = rows[virtualRow.index]
              return (
                <div
                  key={row.id}
                  data-index={virtualRow.index}
                  ref={rowVirtualizer.measureElement}
                  className="absolute left-0 top-0 flex w-full hover:bg-slate-800/60 border-b border-slate-800/40 transition-colors"
                  style={{
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <div
                      key={cell.id}
                      className="p-3 text-sm text-slate-300 font-mono box-border truncate flex items-center"
                      style={{ width: cell.column.getSize() }}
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
      <div className="p-3 bg-slate-950 border-t border-slate-800 text-xs text-slate-500 flex justify-between items-center">
        <div>
          Rendering {rowVirtualizer.getVirtualItems().length} windowed items
        </div>
        <div>
          Total System Pool Size: {rows.length.toLocaleString()} records
        </div>
      </div>
    </div>
  )
}

'use client'

import * as React from 'react'
import { rankItem } from '@tanstack/match-sorter-utils'
import { Search, Filter } from 'lucide-react'

import {
  ColumnDef,
  SortingState,
  VisibilityState,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  flexRender,
} from '@tanstack/react-table'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { Input } from '@/components/ui/input'
import { Button } from './ui/button'
import { DataTablePagination } from '@/components/Pagination'

// ======================================================
// TYPES
// ======================================================
interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]

  loading?: boolean

  searchPlaceholder?: string

  // ✅ searchable fields from backend data
  searchKeys?: string[]
}

// ======================================================
// HELPER
// ======================================================
const getNestedValue = (obj: any, path: string): string => {
  return (
    path
      .split('.')
      .reduce((acc, key) => acc?.[key], obj)
      ?.toString?.() || ''
  )
}

// ======================================================
// FUZZY FILTER
// ======================================================
const fuzzyFilter = (row: any, filterValue: string, searchKeys: string[]) => {
  const search = filterValue.toLowerCase().trim()

  return searchKeys.some((key) => {
    const rawValue = getNestedValue(row.original, key)

    const value = String(rawValue).toLowerCase().trim()

    return rankItem(value, search).passed
  })
}

// ======================================================
// COMPONENT
// ======================================================
export function DataTable<TData extends Record<string, any>, TValue>({
  columns,
  data,
  loading = false,
  searchPlaceholder = 'Search...',
  searchKeys = [],
}: DataTableProps<TData, TValue>) {
  // ======================================================
  // STATES
  // ======================================================
  const [sorting, setSorting] = React.useState<SortingState>([])

  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({})

  const [rowSelection, setRowSelection] = React.useState({})

  const [globalFilter, setGlobalFilter] = React.useState('')

  // ✅ Debounced search
  const [debouncedFilter, setDebouncedFilter] = React.useState('')

  // ======================================================
  // DEBOUNCE
  // ======================================================
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilter(globalFilter)
    }, 400)

    return () => clearTimeout(timer)
  }, [globalFilter])

  // ======================================================
  // TABLE
  // ======================================================
  const table = useReactTable({
    data,
    columns,

    // ✅ Stable row ids
    getRowId: (row: any) => row?._id || row?.id || crypto.randomUUID(),

    getCoreRowModel: getCoreRowModel(),

    getSortedRowModel: getSortedRowModel(),

    getFilteredRowModel: getFilteredRowModel(),

    getPaginationRowModel: getPaginationRowModel(),

    // ✅ Global search
    globalFilterFn: (row, columnId, filterValue) =>
      fuzzyFilter(row, filterValue, searchKeys),

    state: {
      sorting,
      columnVisibility,
      rowSelection,
      globalFilter: debouncedFilter,
    },

    onSortingChange: setSorting,

    onColumnVisibilityChange: setColumnVisibility,

    onRowSelectionChange: setRowSelection,

    onGlobalFilterChange: setGlobalFilter,
  })

  return (
    <div className="w-full">
      {/* ====================================================== */}
      {/* TOOLBAR */}
      {/* ====================================================== */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-4 py-3 w-full">
        {/* COLUMN TOGGLE */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" aria-label="Toggle columns">
              <Filter className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="start">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  checked={column.getIsVisible()}
                  onCheckedChange={(v) => column.toggleVisibility(!!v)}
                >
                  {typeof column.columnDef.header === 'string'
                    ? column.columnDef.header
                    : column.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* SEARCH */}
        <div className="relative flex-1 min-w-[220px] w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />

          <Input
            placeholder={searchPlaceholder}
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* ====================================================== */}
      {/* TABLE */}
      {/* ====================================================== */}
      <div className="w-full overflow-x-auto rounded-md border custom-scroll">
        <Table className="table-auto w-full">
          {/* HEADER */}
          <TableHeader className="bg-gray-50">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="
                          whitespace-normal
                          break-words
                          align-top
                          font-semibold
                          text-gray-700
                        "
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          {/* BODY */}
          <TableBody>
            {/* LOADING */}
            {loading ? (
              Array.from({
                length: 10,
              }).map((_, i) => (
                <TableRow key={i}>
                  {table.getVisibleLeafColumns().map((_, idx) => (
                    <TableCell key={idx}>
                      <div className="h-4 w-full rounded bg-gray-200 animate-pulse" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="
                      hover:bg-muted/40
                      transition-colors
                    "
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className="
                            whitespace-normal
                            break-words
                            align-top
                          "
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={table.getVisibleLeafColumns().length}
                  className="py-12"
                >
                  <div className="flex flex-col items-center justify-center text-sm text-muted-foreground">
                    <Search className="h-8 w-8 mb-2 opacity-40" />

                    <p>No matching results found</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* ====================================================== */}
      {/* PAGINATION */}
      {/* ====================================================== */}
      <div className="mt-4">
        <DataTablePagination table={table} />
      </div>
    </div>
  )
}

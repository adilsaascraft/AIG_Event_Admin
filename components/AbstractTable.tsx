'use client'

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"

type Abstract = {
  abstractNumber: number
  presenterName: string
  title: string
  abstract: string
  abstractType: string
  category: string
  status: string
}

const data: Abstract[] = [
  {
    abstractNumber: 1,
    presenterName: 'Subhash Sinha',
    title: 'this is the title',
    abstract: 'Lorem ipsum dolor sit amet consectetur...',
    abstractType: 'E-poster',
    category: 'Category 1',
    status: 'Pending Review',
  },
  {
    abstractNumber: 2,
    presenterName: 'Dr Amit Lal',
    title: 'this is the title',
    abstract: 'Lorem ipsum dolor sit amet consectetur...',
    abstractType: 'E-poster',
    category: 'Category 2',
    status: 'Reviewed',
  },
  {
    abstractNumber: 3,
    presenterName: 'Dr Ayush Garg',
    title: 'this is the title',
    abstract: 'Lorem ipsum dolor sit amet consectetur...',
    abstractType: 'E-poster',
    category: 'Category 1',
    status: 'Paper Presentation',
  },
]

const columns: ColumnDef<Abstract>[] = [
  {
    accessorKey: 'abstractNumber',
    header: () => <div className="text-left">ABSTRACT NUMBER</div>,
    cell: info => <div>{info.getValue<number>()}</div>,
  },
  {
    accessorKey: 'presenterName',
    header: 'PRESENTER NAME',
    cell: info => <div className="font-semibold">{info.getValue<string>()}</div>,
  },
  {
    accessorKey: 'title',
    header: 'TITLE',
  },
  {
    accessorKey: 'abstract',
    header: 'ABSTRACT',
    cell: info => (
      <div className="truncate max-w-[200px] text-muted-foreground">
        {info.getValue<string>()}
      </div>
    ),
  },
  {
    accessorKey: 'abstractType',
    header: 'ABSTRACT TYPE',
  },
  {
    accessorKey: 'category',
    header: 'CATEGORY',
  },
  {
    accessorKey: 'status',
    header: 'STATUS',
  },
  {
    id: 'actions',
    header: 'Action',
    cell: () => (
      <div className="space-x-2">
        <button className="text-blue-600 hover:underline">Edit</button>
        <button className="text-blue-600 hover:underline">Delete</button>
      </div>
    ),
  },
]

export function AbstractTable() {
  const [globalFilter, setGlobalFilter] = useState('')
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    state: {
      globalFilter,
    },
  })

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">All Abstracts</h2>

      <div className="flex items-center gap-2 mb-4">
        <Input
          placeholder="Search..."
          value={globalFilter ?? ''}
          onChange={e => setGlobalFilter(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id}>
                <TableCell>
                  <input type="checkbox" />
                </TableCell>
                {headerGroup.headers.map(header => (
                  <TableHead key={header.id}>
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map(row => (
              <TableRow key={row.id}>
                <TableCell>
                  <input type="checkbox" />
                </TableCell>
                {row.getVisibleCells().map(cell => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4 text-sm text-muted-foreground">
        {data.length} of {data.length}
      </div>
    </div>
  )
}

"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import { DataTable } from "@/components/DataTable";
import EntitySkeleton from "@/components/EntitySkeleton";

import { fetcher } from "@/lib/fetcher";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

import CreateSupportTicketForm from "@/components/forms/AddSupportForm";
import { statusVariant } from "@/lib/constants";

type SupportTicket = {
  _id: string
  ticketNumber: string
  subject: string
  moduleId: string
  subModuleId?: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'

  status:
    | 'Pending'
    | 'Assigned'
    | 'Under Review'
    | 'Resolved'
    | 'Closed'
    | 'Reopened'

  createdAt: string
  updatedAt: string
}

export default function AllSupportClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const router = useRouter()
  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/support-ticket/my`,
    fetcher,
  )

  const tickets: SupportTicket[] = useMemo(() => data?.data ?? [], [data])

  const handleFormSaved = async () => {
    setSheetOpen(false)
    await mutate()
  }

  const columns: ColumnDef<SupportTicket>[] = [
    {
      accessorKey: 'ticketNumber',
      header: sortableHeader('Ticket #'),
      cell: ({ row }) => (
        <span className="font-semibold">{row.original.ticketNumber}</span>
      ),
    },

    {
      accessorKey: 'subject',
      header: sortableHeader('Subject'),
    },

    {
      accessorKey: 'description',
      header: sortableHeader('Description'),
    },

    {
      accessorKey: 'moduleId',
      header: sortableHeader('Module'),
    },

    {
      accessorKey: 'subModuleId',
      header: sortableHeader('Sub Module'),
    },

    {
      accessorKey: 'priority',
      header: sortableHeader('Priority'),
      cell: ({ row }) => {
        const priority = row.original.priority

        const color =
          priority === 'Critical'
            ? 'bg-red-100 text-red-700'
            : priority === 'High'
              ? 'bg-orange-100 text-orange-700'
              : priority === 'Medium'
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-green-100 text-green-700'

        return (
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${color}`}
          >
            {priority}
          </span>
        )
      },
    },

    {
      accessorKey: 'status',
      header: sortableHeader('Status'),
      cell: ({ row }) => {
        const status = row.original.status

        

        return (
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              statusVariant[row.original.status]
            }`}
          >
            {row.original.status}
          </span>
        )
      },
    },

    {
      id: 'view',
      header: 'View',
      cell: ({ row }) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            router.push(
              `/events/${eventId}/support/raise-a-ticket/${row.original._id}`,
            )
          }
        >
          View
        </Button>
      ),
    },

    // {
    //   accessorKey: 'createdAt',
    //   header: sortableHeader('Created'),
    //   cell: ({ row }) => getIndianFormattedDate(Date(row.original.createdAt)),
    // },

    // {
    //   accessorKey: 'updatedAt',
    //   header: sortableHeader('Last Updated'),
    //   cell: ({ row }) => getIndianFormattedDate(row.original.updatedAt),
    // },
  ]

  if (isLoading) {
    return <EntitySkeleton title="All Tickets" />
  }

  return (
    <div className="bg-background text-foreground">
      {/* ============================================================
          HEADER
      ============================================================ */}

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">All Tickets</h1>

          <p className="text-sm text-muted-foreground">
            Raise and manage your support tickets.
          </p>
        </div>

        <Button
          className="bg-sky-800 hover:bg-sky-900"
          onClick={() => setSheetOpen(true)}
        >
          + Raise A Ticket
        </Button>
      </div>

      {/* ============================================================
          TABLE
      ============================================================ */}

      <DataTable data={tickets} columns={columns} />

      {/* ============================================================
          CREATE TICKET
      ============================================================ */}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          className="w-full overflow-y-auto p-0 sm:w-[700px]"
        >
          <SheetHeader className="border-b px-6 py-4">
            <SheetTitle>Raise A Support Ticket</SheetTitle>
          </SheetHeader>

          <div className="p-6">
            <CreateSupportTicketForm
              eventId={eventId}
              onSuccess={handleFormSaved}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}

/* ============================================================
    SORTABLE HEADER
============================================================ */

function sortableHeader(label: string) {
  const HeaderComponent = ({ column }: any) => {
    const sorted = column.getIsSorted()

    return (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(sorted === 'asc')}
      >
        {label}

        {sorted === 'asc' && <ArrowUp className="ml-2 h-4 w-4" />}

        {sorted === 'desc' && <ArrowDown className="ml-2 h-4 w-4" />}

        {!sorted && <ArrowUpDown className="ml-2 h-4 w-4" />}
      </Button>
    )
  }

  HeaderComponent.displayName = `SortableHeader(${label})`

  return HeaderComponent
}
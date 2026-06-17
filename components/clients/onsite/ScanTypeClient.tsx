"use client"

import { useState, useMemo } from "react"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Checkbox } from "@/components/ui/checkbox"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

import AddScanTypeForm from "@/components/forms/onsite/AddScanTypeForm"

import { DataTable } from "@/components/DataTable"
import { ScanTypeValues } from "@/validations/onsiteSchema"

import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"

import { toast } from "sonner"

import { fetchClient } from '@/lib/fetchClient'
import { fetcher } from "@/lib/fetcher"

import EntitySkeleton from "@/components/EntitySkeleton"
import { getIndianFormattedDate } from "@/lib/formatIndianDate"

export default function ScanTypeClient({
  eventId,
}: {
  eventId: string
}) {
  const [sheetOpen, setSheetOpen] = useState(false)

  const [editingScanType, setEditingScanType] = useState<
    (ScanTypeValues & { _id?: string }) | null
  >(null)

  // ✅ Fetch Scan Types
  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/scan-types`,
    fetcher
  )

  const scanTypes: (ScanTypeValues & { _id: string })[] = useMemo(
    () => data?.data ?? [],
    [data]
  )

  // ✅ Add
  const handleAdd = () => {
    setEditingScanType(null)
    setSheetOpen(true)
  }

  // ✅ Edit
  const handleEdit = (
    scanType: ScanTypeValues & { _id: string }
  ) => {
    setEditingScanType(scanType)
    setSheetOpen(true)
  }

  // ✅ Delete
  const handleDelete = async (id: string) => {
    try {
      const res = await fetchClient(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/scan-types/${id}`,
        {
          method: "DELETE",
        }
      )

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.message || "Delete failed")
      }

      toast("Scan Type has been deleted successfully!", {
        description: getIndianFormattedDate(),
      })

      mutate()

    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌")
    }
  }

  // ✅ Save Callback
  const handleSave = async () => {
    setSheetOpen(false)
    setEditingScanType(null)

    await mutate()
  }

  // ✅ Table Columns
  const columns: ColumnDef<ScanTypeValues & { _id: string }>[] = [
    /**
     * SELECT
     */
    {
      id: 'select',

      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),

      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),

      enableSorting: false,
      enableHiding: false,
    },

    /**
     * SCAN CATEGORY
     */
    {
      accessorKey: 'scanType',

      header: sortableHeader('Scan Category'),

      cell: ({ row }) => {
        return (
          <div className="flex flex-col">
            <span className="font-semibold text-sm">
              {row.original.scanType}
            </span>

            <span className="text-xs text-muted-foreground uppercase">
              {row.original.scanCode}
            </span>
          </div>
        )
      },
    },

    /**
     * DESCRIPTION
     */
    {
      accessorKey: 'description',

      header: sortableHeader('Description'),

      cell: ({ row }) => {
        const description = row.original.description

        return (
          <div className="max-w-[250px] truncate text-sm text-muted-foreground">
            {description || '--'}
          </div>
        )
      },
    },

    /**
     * SCAN MODE
     */
    {
      accessorKey: 'scanMode',

      header: sortableHeader('Scan Mode'),

      cell: ({ row }) => {
        const mode = row.original.scanMode

        const isSingle = mode === 'single'

        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              isSingle
                ? 'text-blue-800 bg-blue-100 hover:bg-blue-200'
                : 'text-purple-800 bg-purple-100 hover:bg-purple-200'
            }`}
          >
            {isSingle ? 'Single Scan' : 'Multiple Scan'}
          </span>
        )
      },
    },

    /**
     * RE-ENTRY
     */
    {
      accessorKey: 'allowReEntry',

      header: sortableHeader('Re-Entry/Scans'),

      cell: ({ row }) => {
        const allowed = row.original.allowReEntry

        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              allowed
                ? 'text-emerald-800 bg-emerald-100'
                : 'text-gray-700 bg-gray-100'
            }`}
          >
            {allowed ? 'Allowed' : 'Blocked'}
          </span>
        )
      },
    },

    /**
     * START TIME
     */
    {
                  header: sortableHeader("Scan Start Time"),
                  accessorKey: "scanStartTime",
                  cell: ({ row }) => {
                    const dt = row.original?.scanStartTime
            
                    if (!dt) {
                      return (
                        <span className="text-muted-foreground">
                          N/A
                        </span>
                      )
                    }
            
                    return (
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {getIndianFormattedDate(new Date(dt))}
                        </span>
                      </div>
                    )
                  },
                },

    {
                  header: sortableHeader("Scan End Time"),
                  accessorKey: "scanEndTime",
                  cell: ({ row }) => {
                    const dt = row.original?.scanEndTime
            
                    if (!dt) {
                      return (
                        <span className="text-muted-foreground">
                          N/A
                        </span>
                      )
                    }
            
                    return (
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {getIndianFormattedDate(new Date(dt))}
                        </span>
                      </div>
                    )
                  },
                },
    /**
     * STATUS
     */
    {
      accessorKey: 'status',

      header: sortableHeader('Status'),

      cell: ({ row }) => {
        const status = row.original.status

        const isActive = status === 'Active'

        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              isActive
                ? 'text-green-800 bg-green-100 hover:bg-green-200'
                : 'text-red-800 bg-red-100 hover:bg-red-200'
            }`}
          >
            {isActive ? 'Active' : 'Inactive'}
          </span>
        )
      },
    },

    /**
     * ACTIONS
     */
    {
      id: 'actions',

      header: 'Actions',

      cell: ({ row }) => (
        <div className="flex gap-2">
          {/* EDIT */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEdit(row.original)}
          >
            Edit
          </Button>

          {/* DELETE */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button className="bg-sky-800 hover:bg-sky-900" size="sm">
                Delete
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>

                <AlertDialogDescription>
                  This action cannot be undone. It will permanently delete{' '}
                  <span className="font-semibold">{row.original.scanType}</span>
                  .
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>

                <AlertDialogAction
                  className="bg-red-600 hover:bg-red-700 text-white"
                  onClick={() => handleDelete(row.original._id)}
                >
                  Confirm
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      ),
    },
  ]

  // ✅ Loading / Error UI
  if (isLoading) {
    return <EntitySkeleton title="Scan Categories" />
  }

  if (error) {
    return (
      <div className="p-4 text-red-600">
        Failed to load scan categories. Please try again later.
      </div>
    )
  }

  return (
    <div className="bg-background text-foreground">

      {/* Header */}
      <div className="flex justify-between items-center mb-4">

        <h1 className="text-2xl font-bold">
          Scan Categories
        </h1>

        <Button
          onClick={handleAdd}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Add Scan Category
        </Button>

      </div>

      {/* Table */}
      <DataTable
        data={scanTypes}
        columns={columns}
      />

      {/* Sheet */}
      <Sheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      >
        <SheetContent
          side="right"
          className="w-[500px] sm:w-[600px]"
        >

          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingScanType
                ? "Edit Scan Category"
                : "Add Scan Category"}
            </h2>
          </div>

          <AddScanTypeForm
            eventId={eventId}
            defaultValues={editingScanType || undefined}
            onSave={handleSave}
          />

        </SheetContent>
      </Sheet>
    </div>
  )
}

// ✅ Reusable Sortable Header
function sortableHeader(label: string) {

  const HeaderComponent = ({ column }: any) => {

    const sorted = column.getIsSorted()

    return (
      <Button
        variant="ghost"
        onClick={() =>
          column.toggleSorting(sorted === "asc")
        }
      >
        {label}

        {sorted === "asc" && (
          <ArrowUp className="h-4 w-4 ml-2" />
        )}

        {sorted === "desc" && (
          <ArrowDown className="h-4 w-4 ml-2" />
        )}

        {!sorted && (
          <ArrowUpDown className="h-4 w-4 ml-2" />
        )}
      </Button>
    )
  }

  HeaderComponent.displayName = `SortableHeader(${label})`

  return HeaderComponent
}
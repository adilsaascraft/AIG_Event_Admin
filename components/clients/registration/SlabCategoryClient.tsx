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
import AddSlabCategoryForm from "@/components/forms/registration/AddSlabCategoryForm"
import { DataTable } from "@/components/DataTable"
import { SlabValues } from "@/validations/registrationSchema"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, ArrowUp, ArrowDown, XCircle, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import { fetchClient } from "@/lib/fetchClient"
import { fetcher } from "@/lib/fetcher"
import EntitySkeleton from "@/components/EntitySkeleton"
import { getIndianFormattedDate } from "@/lib/formatIndianDate"

export default function SlabCategoryClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingSlab, setEditingSlab] = useState<
    (SlabValues & { _id?: string }) | null
  >(null)

  // ✅ Fetch Slabs
  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/slabs`,
    fetcher
  )

  const slabs: (SlabValues & { _id: string })[] = useMemo(
    () => data?.data ?? [],
    [data]
  )

  // ✅ Add/Edit
  const handleAdd = () => {
    setEditingSlab(null)
    setSheetOpen(true)
  }

  const handleEdit = (slab: SlabValues & { _id: string }) => {
    setEditingSlab(slab)
    setSheetOpen(true)
  }

  // ✅ Delete
  const handleDelete = async (id: string) => {
    try {
      const res = await fetchClient(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/slabs/${id}`,
        { method: "DELETE" }
      )

      const result = await res.json()
      if (!res.ok) throw new Error(result.message || "Delete failed")

      toast.warning("Slab Category deleted successfully!", {
        description: getIndianFormattedDate(),
      })

      mutate() // refresh list
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌")
    }
  }

  // ✅ Save callback (triggered by AddSlabCategoryForm)
  const handleSave = async () => {
    setSheetOpen(false)
    setEditingSlab(null)
    await mutate()
  }

  // ✅ Table columns
  const columns: ColumnDef<SlabValues & { _id: string }>[] = [
    {
      id: "select",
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
    {
      accessorKey: "slabName",
      header: sortableHeader("Slab Category Name"),
      cell: ({ row }) => {
        return (
          <span className="text-extrabold font-medium">{row.original.slabName}</span>
        )
      }
    },
    {
      accessorKey: "description",
      header: sortableHeader("Slab Description"),
      cell: ({ row }) => {
        return (
          <span className="text-xs font-normal text-gray-500">{row.original.description || "N/A"}</span>
        )
      }
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => (
        <span className="px-3 py-1 rounded-lg text-sm font-semibold bg-green-100 text-green-700 border border-green-200">
          {row.original.amount || 0}
        </span>
      ),
    },
    {
      accessorKey: "AccompanyAmount",
      header: "Accompany Amount",
      cell: ({ row }) => (
        <span className="px-3 py-1 rounded-lg text-sm font-semibold bg-sky-100 text-sky-700 border border-sky-200">
          {row.original.AccompanyAmount || 0}
        </span>
      ),
    },
    {
      accessorKey: "startDateTime",
      header: "Start Date",
      cell: ({ row }) => {
        const value = row.original.startDateTime;
        return value
          ? getIndianFormattedDate(new Date(value))
          : "Invalid Date";
      },
    },
    {
      accessorKey: "endDateTime",
      header: "End Date",
      cell: ({ row }) => {
        const value = row.original.endDateTime;
        return value
          ? getIndianFormattedDate(new Date(value))
          : "Invalid Date";
      },
    },
    {
      accessorKey: "status",
      header: sortableHeader("Status"),
      cell: ({ row }) => {
        const endDate = new Date(row.original.endDateTime)
        const isEnded = endDate.getTime() < new Date().getTime()

        return isEnded ? (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 text-red-700 border border-red-200">
            <XCircle className="h-4 w-4 fill-red-500 text-red-500" />
            <span className="text-sm font-medium">Slab Ended</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-700 border border-green-200">
            <CheckCircle2 className="h-4 w-4 fill-green-500 text-green-500" />
            <span className="text-sm font-medium">Slab Active</span>
          </div>
        )
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => handleEdit(row.original)}>
            Edit
          </Button>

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
                  This action cannot be undone. It will permanently delete{" "}
                  <span className="font-semibold">{row.original.slabName}</span>.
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
  if (isLoading) return <EntitySkeleton title="Slab Categories" />
  if (error)
    return <div className="p-4 text-red-600">Failed to load slab categories</div>

  return (
    <div className="bg-background text-foreground">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Slab Categories</h1>
        <Button onClick={handleAdd} className="bg-sky-800 text-white hover:bg-sky-900">
          + Add Slab Category
        </Button>
      </div>

      {/* Table */}
      <DataTable data={slabs} columns={columns} />

      {/* Sheet (Drawer) */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingSlab ? "Edit Slab Category" : "Add Slab Category"}
            </h2>
          </div>

          <AddSlabCategoryForm
            eventId={eventId}
            defaultValues={
              editingSlab
                ? {
                  ...editingSlab
                }
                : undefined
            }
            onSave={handleSave}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}

// helper to DRY sortable column headers
function sortableHeader(label: string) {
  const HeaderComponent = ({ column }: any) => {
    const sorted = column.getIsSorted()
    return (
      <Button variant="ghost" onClick={() => column.toggleSorting(sorted === "asc")}>
        {label}
        {sorted === "asc" && <ArrowUp className="h-4 w-4 ml-2" />}
        {sorted === "desc" && <ArrowDown className="h-4 w-4 ml-2" />}
        {!sorted && <ArrowUpDown className="h-4 w-4 ml-2" />}
      </Button>
    )
  }

  HeaderComponent.displayName = `SortableHeader(${label})`
  return HeaderComponent
}

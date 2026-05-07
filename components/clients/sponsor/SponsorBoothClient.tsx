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
import AddBoothForm from "@/components/forms/sponsor/AddBoothForm"
import { DataTable } from "@/components/DataTable"
import { SponsorBoothValues } from "@/validations/sponsorSchema"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"
import { toast } from "sonner"
import { fetchClient } from '@/lib/fetchClient'
import { fetcher } from "@/lib/fetcher"
import EntitySkeleton from "@/components/EntitySkeleton"
import { getIndianFormattedDate } from "@/lib/formatIndianDate"

export default function SponsorBoothClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingBooth, setEditingBooth] = useState<
    (SponsorBoothValues & { _id?: string }) | null
  >(null)

  // ✅ Fetch Sponsor Booths
  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/booths`,
    fetcher
  )

  const halls: (SponsorBoothValues & { _id: string })[] = useMemo(
    () => data?.data ?? [],
    [data]
  )

  // ✅ Add/Edit
  const handleAdd = () => {
    setEditingBooth(null)
    setSheetOpen(true)
  }

  const handleEdit = (hall: any) => {
    setEditingBooth({
      ...hall,

      // convert populated object -> id
      hallId:
        typeof hall.hallId === "object"
          ? hall.hallId?._id
          : hall.hallId,
    })

    setSheetOpen(true)
  }

  // ✅ Delete
  const handleDelete = async (id: string) => {
    try {
      const res = await fetchClient(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/booths/${id}`,
        { method: "DELETE" }
      )

      const result = await res.json()
      if (!res.ok) throw new Error(result.message || "Delete failed")

      toast("Booth has been deleted successfully!", {
        description: getIndianFormattedDate(),
      })

      mutate() // refresh list
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌")
    }
  }

  // ✅ Save callback (triggered by AddCategoryForm)
  const handleSave = async () => {
    setSheetOpen(false)
    setEditingBooth(null)
    await mutate()
  }

  // ✅ Table columns
  const columns: ColumnDef<SponsorBoothValues & { _id: string }>[] = [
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
      accessorKey: "booth",
      header: sortableHeader("Booth Name / Number"),
      cell: ({ row }) => {
        return (
          <span className="text-extrabold font-medium">{row.original.booth}</span>
        )
      }
    },
    {
      accessorKey: "hallId",
      header: sortableHeader("Hall Name"),

      cell: ({ row }) => {
        const hall: any = row.original.hallId;

        return (
          <span className="text-extrabold font-medium">
            {hall?.hallName || "N/A"}
          </span>
        );
      },
    },
    {
      accessorKey: "stallType",
      header: sortableHeader("Stall Type"),
      cell: ({ row }) => {
        return (
          <span className="text-extrabold font-medium">{row.original.stallType}</span>
        )
      }
    },
    {
      accessorKey: "boothImageUpload",
      header: "View Floor Plan",
      cell: ({ row }) => {
        const file = row.original.boothImageUpload;

        // Handle both uploaded File and string URL
        const fileUrl =
          typeof file === "string"
            ? file
            : file instanceof File
              ? URL.createObjectURL(file)
              : undefined;

        return fileUrl ? (
          <Button
            variant="outline"
            size="sm"
            className="text-white-600 hover:text-sky-900"
            onClick={() => window.open(fileUrl, "_blank")}
          >
            View
          </Button>
        ) : (
          <span className="text-gray-500 italic">No file</span>
        );
      },
    },
    {
      accessorKey: "status",
      header: sortableHeader("Status"),
      cell: ({ row }) => {
        const type = row.original.status;
        const isActive = type === "Active";
        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${isActive ? "text-green-800 hover:text-green-900 bg-green-100 hover:bg-green-200"
                : "text-red-800 hover:text-red-900 bg-red-100 hover:bg-red-200"
              }`}
          >
            {isActive ? "Active" : "Inactive"}
          </span>
        );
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
                  <span className="font-semibold">{row.original.booth}</span>.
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
  if (isLoading) return <EntitySkeleton title="Sponsor Halls" />
  if (error)
    return <div className="p-4 text-red-600">Failed to load booths</div>

  return (
    <div className="bg-background text-foreground">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Booth / Stall</h1>
        <Button onClick={handleAdd} className="bg-sky-800 text-white hover:bg-sky-900">
          + Add Booth
        </Button>
      </div>

      {/* Table */}
      <DataTable data={halls} columns={columns} />

      {/* Sheet (Drawer) */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingBooth ? "Edit Booth" : "Add Booth"}
            </h2>
          </div>

          <AddBoothForm
            eventId={eventId}
            defaultValues={editingBooth || undefined}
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

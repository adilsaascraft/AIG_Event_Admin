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
import AddSponsorRegistrationQuotaForm from "@/components/forms/sponsor/AddSponsorRegistrationQuotaForm"
import { DataTable } from "@/components/DataTable"
import { RegistrationQuotaValues } from "@/validations/sponsorSchema"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"
import { toast } from "sonner"
import EntitySkeleton from "@/components/EntitySkeleton"
import { getIndianFormattedDate } from "@/lib/formatIndianDate"

export default function SponsorRegistrationQuotaClient({
  eventId,
}: {
  eventId: string
}) {
  const [sheetOpen, setSheetOpen] = useState(false)

  const [editingQuota, setEditingQuota] = useState<
    (RegistrationQuotaValues & { _id?: string }) | null
  >(null)

  // ✅ SWR Fetcher
  const fetcher = async (url: string) => {
    const token = localStorage.getItem("token")

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.message || "Failed to fetch data")
    }

    return data
  }

  // ✅ Fetch Registration Quotas
  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/quotas`,
    fetcher
  )

  // ✅ Data Mapping
  const quotas = useMemo(() => {
    if (!data?.data) return []

    return data.data.map((item: any) => ({
      _id: item._id,
      sponsorId: item.sponsorId?._id || "",
      sponsorName: item.sponsorId?.sponsorName || "N/A",
      quota: String(item.quota || ""),
      startDateTime: item.startDateTime,
      endDateTime: item.endDateTime,
    }))
  }, [data])

  // ✅ Add
  const handleAdd = () => {
    setEditingQuota(null)
    setSheetOpen(true)
  }

  // ✅ Edit
  const handleEdit = (
    quota: RegistrationQuotaValues & { _id: string }
  ) => {
    setEditingQuota(quota)
    setSheetOpen(true)
  }

  // ✅ Delete
  const handleDelete = async (id: string) => {
    try {
      const token = localStorage.getItem("token")

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/quotas/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.message || "Delete failed")
      }

      toast("Quota deleted successfully!", {
        description: getIndianFormattedDate(),
      })

      mutate()
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌")
    }
  }

  // ✅ Save
  const handleSave = async () => {
    setSheetOpen(false)
    setEditingQuota(null)

    await mutate()
  }

  // ✅ Table Columns
  const columns: ColumnDef<
    RegistrationQuotaValues & { _id: string }
  >[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) =>
            table.toggleAllPageRowsSelected(!!value)
          }
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) =>
            row.toggleSelected(!!value)
          }
        />
      ),
    },

    {
      accessorKey: "sponsorName",
      header: sortableHeader("Sponsor Name"),
      cell: ({ row }) => {
        return (
          <span className="text-extrabold font-medium">
            {row.original.sponsorName}
          </span>
        )
      },
    },

    {
      accessorKey: "quota",
      header: sortableHeader("Registration Quota"),
      cell: ({ row }) => {
        return (
          <span className="text-extrabold font-medium">
            {row.original.quota}
          </span>
        )
      },
    },

    {
      header: sortableHeader("Start Date & Time"),
      accessorKey: "startDateTime",
      cell: ({ row }) => {
        const dt = row.original?.startDateTime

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
      header: sortableHeader("End Date & Time"),
      accessorKey: "endDateTime",
      cell: ({ row }) => {
        const dt = row.original?.endDateTime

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
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEdit(row.original)}
          >
            Edit
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                className="bg-sky-800 hover:bg-sky-900"
                size="sm"
              >
                Delete
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Are you sure?
                </AlertDialogTitle>

                <AlertDialogDescription>
                  This will permanently delete{" "}
                  <span className="font-semibold">
                    {row.original.sponsorName}
                  </span>
                  .
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>
                  Cancel
                </AlertDialogCancel>

                <AlertDialogAction
                  className="bg-red-600 hover:bg-red-700 text-white"
                  onClick={() =>
                    handleDelete(row.original._id)
                  }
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

  // ✅ Loading State
  if (isLoading) {
    return <EntitySkeleton title="Sponsor Quota" />
  }

  // ✅ Error State
  if (error) {
    return (
      <div className="p-4 text-red-600">
        Failed to load quota
      </div>
    )
  }

  return (
    <div className="bg-background text-foreground">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">
          Sponsor Registration Quota
        </h1>

        <Button
          onClick={handleAdd}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Add Registration Quota
        </Button>
      </div>

      <DataTable data={quotas} columns={columns} />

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
              {editingQuota
                ? "Edit Sponsor Registration Quota"
                : "Add Sponsor Registration Quota"}
            </h2>
          </div>

          <AddSponsorRegistrationQuotaForm
            eventId={eventId}
            defaultValues={editingQuota || undefined}
            onSave={handleSave}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}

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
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
import AddSponsorAccomodationQuotaForm from "@/components/forms/sponsor/AddSponsorAccomodationQuotaForm"
import { DataTable } from "@/components/DataTable"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"
import { toast } from "sonner"
import EntitySkeleton from "@/components/EntitySkeleton"
import { fetcher } from "@/lib/fetcher"
import { getIndianFormattedDate } from "@/lib/formatIndianDate"

/* ================= COMPONENT ================= */

export default function SponsorAccomodationQuotaClient({
  eventId,
}: {
  eventId: string
}) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingQuota, setEditingQuota] = useState<any>(null)

  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/accomodation-quotas`,
    fetcher
  )



  /* ================= DATA MAPPING ================= */

  const quotas = useMemo(() => {
    if (!data?.data) return []

    return data.data.flatMap((item: any) =>
      item.quotas.map((q: any) => ({
        _id: item._id, // parent record id
        quotaItemId: q._id, // individual quota item id

        sponsorId: item.sponsorId?._id,
        sponsorName: item.sponsorId?.sponsorName,

        quotaId: q.quotaId?._id,
        hotelName: q.quotaId?.hotelId?.hotelName,
        checkinDateTime:
          q.quotaId?.checkinDateTime,

        checkoutDateTime:
          q.quotaId?.checkoutDateTime,

        numberOfQuota: q.numberOfQuota,
      }))
    )
  }, [data])

  /* ================= CRUD ================= */

  const handleAdd = () => {
    setEditingQuota(null)
    setSheetOpen(true)
  }

  const handleEdit = (row: any) => {
    setEditingQuota({
      _id: row._id,
      sponsorId: row.sponsorId,
      quotaId: row.quotaId,
      numberOfQuota: row.numberOfQuota,
    })
    setSheetOpen(true)
  }

  const handleDelete = async (quotaItemId: string, quotaId: string) => {
    try {
      const token = localStorage.getItem("token")

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/accomodation-quotas/${quotaItemId}/${quotaId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const result = await res.json()
      if (!res.ok) throw new Error(result.message)

      toast.warning("Quota deleted successfully")
      mutate()
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  const handleSave = async () => {
    setSheetOpen(false)
    setEditingQuota(null)
    await mutate()
  }

  /* ================= COLUMNS ================= */

  const columns: ColumnDef<any>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
        />
      ),
    },

    {
      accessorKey: "sponsorName",
      header: sortableHeader("Sponsor Name"),
    },

    {
      accessorKey: "hotelName",
      header: sortableHeader("Hotel Name"),
    },
    {
      accessorKey: "numberOfQuota",
      header: sortableHeader("No. of Quota"),
    },

    {
      header: sortableHeader("Check-in Date & Time"),
      accessorKey: "checkinDateTime",
      cell: ({ row }) => {
        const dt = row.original?.checkinDateTime;

        if (!dt) return <span className="text-muted-foreground">N/A</span>;

        return (
          <div className="flex flex-col">
            <span className="font-medium">
              {getIndianFormattedDate(new Date(dt))}
            </span>
          </div>
        );
      },
    },

    {
      header: sortableHeader("Check-out Date & Time"),
      accessorKey: "checkoutDateTime",
      cell: ({ row }) => {
        const dt = row.original?.checkoutDateTime;

        if (!dt) return <span className="text-muted-foreground">N/A</span>;

        return (
          <div className="flex flex-col">
            <span className="font-medium">
              {getIndianFormattedDate(new Date(dt))}
            </span>
          </div>
        );
      },
    },

    {
      accessorKey: "numberOfQuota",
      header: sortableHeader("No. of Quota"),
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
              <Button size="sm" className="bg-sky-800 hover:bg-sky-900 text-white">
                Delete
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete quota?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will remove only this quota entry.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-red-600 hover:bg-red-700"
                  onClick={() =>
                    handleDelete(
                      row.original._id,
                      row.original.quotaId
                    )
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

  /* ================= UI ================= */

  if (isLoading) return <EntitySkeleton title="Accommodation Quota" />
  if (error) return <div className="p-4 text-red-600">Failed to load</div>

  return (
    <div className="bg-background text-foreground">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">
          Sponsor Accommodation Quota
        </h1>

        <Button
          onClick={handleAdd}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Add Quota
        </Button>
      </div>

      <DataTable data={quotas} columns={columns} />

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingQuota ? "Edit Quota" : "Add Quota"}
            </h2>
          </div>

          <AddSponsorAccomodationQuotaForm
            eventId={eventId}
            defaultValues={editingQuota || undefined}
            onSave={handleSave}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}

/* ================= SORT HEADER ================= */

function sortableHeader(label: string) {
  return ({ column }: any) => {
    const sorted = column.getIsSorted()

    return (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(sorted === "asc")}
      >
        {label}
        {sorted === "asc" && <ArrowUp className="h-4 w-4 ml-2" />}
        {sorted === "desc" && <ArrowDown className="h-4 w-4 ml-2" />}
        {!sorted && <ArrowUpDown className="h-4 w-4 ml-2" />}
      </Button>
    )
  }
}
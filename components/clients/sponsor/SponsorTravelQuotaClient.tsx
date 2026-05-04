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
import AddSponsorTravelQuotaForm from "@/components/forms/sponsor/AddSponsorTravelQuotaForm"
import { DataTable } from "@/components/DataTable"
import { RegistrationQuotaValues } from "@/validations/sponsorSchema"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"
import { toast } from "sonner"
import EntitySkeleton from "@/components/EntitySkeleton"
import { getIndianFormattedDate } from "@/lib/formatIndianDate"

export default function SponsorQuotaClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingQuota, setEditingQuota] = useState<(RegistrationQuotaValues & { _id?: string }) | null>(null)

  // ✅ SWR fetch
  const fetcher = async (url: string) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
    const res = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
    const json = await res.json()
    if (!res.ok) throw new Error(json.message || "Failed to fetch data")
    return json
  }

  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/travel-quotas`,
    fetcher
  )

  // ✅ Fetch Sponsor Quota Summary (optional)
  const { data: summaryData } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/quota-summary`,
    fetcher
  )

  // ----- date display helper (supports string | Date)
  function formatDisplayDate(dateInput?: string | Date | null) {
    if (!dateInput) return "N/A"
    const date = dateInput instanceof Date ? dateInput : new Date(dateInput)
    if (isNaN(date.getTime())) return "N/A"
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
  }

  // Data Mapping - normalize startDate/endDate so table always gets something sane
  const quotas = useMemo(() => {
    if (!data?.data) return []

    const summary = summaryData?.data
    // debug
    console.log("raw quotas api response:", data)
    console.log("raw quota summary response:", summaryData)

    return data.data.map((item: any) => {
      // Normalize: if item.startDate exists and is parsable, keep as ISO string; else null
      const safeStart = item.startDate ? new Date(item.startDate) : null
      const safeEnd = item.endDate ? new Date(item.endDate) : null

      const mapped = {
        _id: item._id,
        sponsorId: item.sponsorId?._id || "",
        sponsorName: item.sponsorId?.sponsorName || "N/A",
        quota: String(item.quota ?? ""),
        status: item.status ?? "Inactive",
        // store ISO string (or null) so consistent type at runtime:
        startDate: safeStart && !isNaN(safeStart.getTime()) ? safeStart.toISOString() : null,
        endDate: safeEnd && !isNaN(safeEnd.getTime()) ? safeEnd.toISOString() : null,

        // Summary API merge
        usedRegistrations:
          summary?.sponsorId === item.sponsorId?._id ? summary.usedRegistrations : 0,

        remainingQuota:
          summary?.sponsorId === item.sponsorId?._id
            ? summary.remainingQuota
            : Number(item.quota ?? 0) - (summary?.usedRegistrations ?? 0),
      }

      console.log("mapped quota item:", mapped)
      return mapped
    })
  }, [data, summaryData])

  // CRUD Handlers (unchanged)
  const handleAdd = () => {
    setEditingQuota(null)
    setSheetOpen(true)
  }

  const handleEdit = (quota: RegistrationQuotaValues & { _id: string }) => {
    setEditingQuota(quota)
    setSheetOpen(true)
  }

  const handleDelete = async (id: string) => {
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/travel-quotas/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.message || "Delete failed")

      toast("Quota deleted successfully!", {
        description: getIndianFormattedDate(),
      })
      mutate()
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌")
    }
  }

  const handleSave = async () => {
    setSheetOpen(false)
    setEditingQuota(null)
    await mutate()
  }

  // Columns (use formatDisplayDate on the stored ISO string)
  const columns: ColumnDef<RegistrationQuotaValues & { _id: string }>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} />
      ),
    },
    {
      accessorKey: "sponsorName",
      header: sortableHeader("Sponsor Name"),
      cell: ({ row }) => <span className="text-extrabold font-medium">{row.original.sponsorName}</span>,
    },
    {
      accessorKey: "quota",
      header: sortableHeader("Travel Quota"),
      cell: ({ row }) => <span className="text-extrabold font-medium">{row.original.quota}</span>,
    },
    {
      accessorKey: "usedRegistrations",
      header: sortableHeader("Used Quota"),
      cell: ({ row }) => <span className="text-extrabold font-medium">{row.original.usedRegistrations}</span>,
    },
    {
      accessorKey: "remainingQuota",
      header: sortableHeader("Remaining Quota"),
      cell: ({ row }) => <span className="text-extrabold font-medium">{row.original.remainingQuota}</span>,
    },
    {
      accessorKey: "startDateTime",
      header: sortableHeader("Start Date"),
      cell: ({ row }) => (
        <span className="text-extrabold font-medium">{formatDisplayDate(row.original.startDateTime)}</span>
      ),
    },
    {
      accessorKey: "endDateTime",
      header: sortableHeader("End Date"),
      cell: ({ row }) => (
        <span className="text-extrabold font-medium">{formatDisplayDate(row.original.endDateTime)}</span>
      ),
    },
    {
      accessorKey: "status",
      header: sortableHeader("Status"),
      cell: ({ row }) => {
        const type = row.original.status
        const isActive = type === "Active"
        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              isActive ? "text-green-800 hover:text-green-900 bg-green-100 hover:bg-green-200" : "text-red-800 hover:text-red-900 bg-red-100 hover:bg-red-200"
            }`}
          >
            {isActive ? "Active" : "Inactive"}
          </span>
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
                  This will permanently delete <span className="font-semibold">{row.original.sponsorName}</span>.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-red-600 hover:bg-red-700 text-white" onClick={() => handleDelete(row.original._id)}>
                  Confirm
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      ),
    },
  ]

  if (isLoading) return <EntitySkeleton title="Sponsor Quota" />
  if (error) return <div className="p-4 text-red-600">Failed to load quota</div>

  // debug: inspect final array being passed to DataTable
  console.log("final quotas sent to DataTable:", quotas)

  return (
    <div className="bg-background text-foreground">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Sponsor Travel Quota</h1>
        <Button onClick={handleAdd} className="bg-sky-800 text-white hover:bg-sky-900">
          + Add Travel Quota
        </Button>
      </div>

      <DataTable data={quotas} columns={columns} />

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">{editingQuota ? "Edit Sponsor Quota" : "Add Sponsor Quota"}</h2>
          </div>
          <AddSponsorTravelQuotaForm eventId={eventId} defaultValues={editingQuota || undefined} onSave={handleSave} />
        </SheetContent>
      </Sheet>
    </div>
  )
}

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

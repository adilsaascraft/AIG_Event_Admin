"use client"

import { useState, useMemo } from "react"
import { useParams } from "next/navigation"
import useSWR from "swr"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"

import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog"

import { DataTable } from "@/components/DataTable"
import AddRoomForm from "@/components/forms/accomodation/AddRoomForm"

import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"

import { toast } from "sonner"
import { fetchClient } from "@/lib/fetchClient"
import { fetcher } from "@/lib/fetcher"
import EntitySkeleton from "@/components/EntitySkeleton"
import { getIndianFormattedDate } from "@/lib/formatIndianDate"

// ----------------------
// UPDATED TYPE
type Room = {
  _id: string
  numberOfRooms: number
  availableRooms: number
  checkinDateTime: string
  checkoutDateTime: string


  hotelId?: {
    _id: string
    hotelName: string
    checkinTime: string
    checkoutTime: string
  }
}

// ----------------------
export default function RoomClient() {
  const { eventId } = useParams()

  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingRoom, setEditingRoom] = useState<string | null>(null)

  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/add-rooms`,
    fetcher
  )
  const rooms: Room[] = useMemo(() => {
    return data?.data ?? [];
  }, [data]);

  // ----------------------
  const handleAdd = () => {
    setEditingRoom(null)
    setSheetOpen(true)
  }

  const handleEdit = (room: Room) => {
    setEditingRoom(room._id)
    setSheetOpen(true)
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await fetchClient(
        `${process.env.NEXT_PUBLIC_API_URL}/api/add-rooms/${id}`,
        { method: "DELETE" }
      )

      const result = await res.json()
      if (!res.ok) throw new Error(result.message)

      toast("Room deleted successfully!", {
        description: getIndianFormattedDate(),
      })

      mutate()
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌")
    }
  }

  const handleSave = async () => {
    setSheetOpen(false)
    setEditingRoom(null)
    await mutate()
  }

  // ----------------------
  const columns: ColumnDef<Room>[] = [
    // SELECT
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

    // HOTEL
    {
      id: "hotelName",
      accessorFn: (row) => row.hotelId?.hotelName,
      header: sortableHeader("Hotel Name"),
      cell: ({ row }) => row.original.hotelId?.hotelName || "-",
    },


    // TOTAL ROOMS
    {
      accessorKey: "numberOfRooms",
      header: sortableHeader("Total Rooms"),
    },

    // ✅ PROGRESS BAR COLUMN
    {
      id: "availability",
      header: "Availability",
      cell: ({ row }) => {
        const total = row.original.numberOfRooms
        const available = row.original.availableRooms
        const used = total - available

        const percentage = total > 0 ? (used / total) * 100 : 0

        // Color logic
        let color = "bg-green-500"
        if (percentage > 70) color = "bg-red-500"
        else if (percentage > 40) color = "bg-yellow-500"

        return (
          <div className="w-[160px] space-y-1">
            <div className="flex justify-between text-xs">
              <span>{used}/{total} Room Assigned</span>
              <span>{Math.round(percentage)}%</span>
            </div>

            <div className="relative">
              <Progress value={percentage} className="h-2" />
              <div
                className={`absolute top-0 left-0 h-2 rounded-full ${color}`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        )
      },
    },

    // START DATE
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





    // ACTIONS
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleEdit(row.original)}
          >
            Edit
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" className="bg-sky-800 hover:bg-sky-900">
                Delete
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete this room entry.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => handleDelete(row.original._id)}
                  className="bg-red-600 hover:bg-red-700"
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

  // ----------------------
  if (isLoading) return <EntitySkeleton title="Rooms" />
  if (error) return <div className="p-4 text-red-600">Failed to load rooms</div>

  return (
    <div className="bg-background text-foreground p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Rooms</h1>
        <Button
          onClick={handleAdd}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Add Room
        </Button>
      </div>

      {/* Table */}
      <DataTable data={rooms} columns={columns} />

      {/* Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingRoom ? "Edit Room" : "Add Room"}
            </h2>
          </div>

          <AddRoomForm
            data={editingRoom}
            onClose={() => setSheetOpen(false)}
            onSuccess={handleSave}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}

// ----------------------
function sortableHeader(label: string) {
  return ({ column }: any) => {
    const sorted = column.getIsSorted()
    return (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(sorted === "asc")}
      >
        {label}
        {sorted === "asc" && <ArrowUp className="ml-2 h-4 w-4" />}
        {sorted === "desc" && <ArrowDown className="ml-2 h-4 w-4" />}
        {!sorted && <ArrowUpDown className="ml-2 h-4 w-4" />}
      </Button>
    )
  }
}
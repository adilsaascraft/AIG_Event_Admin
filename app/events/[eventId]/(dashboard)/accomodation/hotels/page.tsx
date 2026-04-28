"use client"

import { useState, useMemo } from "react"
import { useParams } from "next/navigation"
import useSWR from "swr"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Checkbox } from "@/components/ui/checkbox"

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
type Room = {
  _id: string
  numberOfRooms: number
  createdAt: string

  hotelId?: {
    _id: string
    hotelName: string
  }

  roomCategoryId?: {
    _id: string
    roomCategory: string
    roomType: string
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

  const rooms: Room[] = useMemo(() => data?.data ?? [], [data])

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
      id: "hotel",
      accessorFn: (row) => row.hotelId?.hotelName,
      header: sortableHeader("Hotel"),
      cell: ({ row }) => row.original.hotelId?.hotelName,
    },
    {
      id: "category",
      accessorFn: (row) => row.roomCategoryId?.roomCategory,
      header: sortableHeader("Category"),
      cell: ({ row }) => row.original.roomCategoryId?.roomCategory,
    },
    {
      id: "roomType",
      accessorFn: (row) => row.roomCategoryId?.roomType,
      header: sortableHeader("Room Type"),
      cell: ({ row }) => row.original.roomCategoryId?.roomType,
    },
    {
      accessorKey: "numberOfRooms",
      header: sortableHeader("Rooms"),
    },
    {
      id: "created",
      accessorFn: (row) => new Date(row.createdAt),
      header: sortableHeader("Created"),
      cell: ({ row }) =>
        getIndianFormattedDate(new Date(row.original.createdAt)),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => handleEdit(row.original)}>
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
                <AlertDialogAction onClick={() => handleDelete(row.original._id)}>
                  Confirm
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      ),
    },
  ]

  if (isLoading) return <EntitySkeleton title="Rooms" />
  if (error) return <div className="p-4 text-red-600">Failed to load rooms</div>

  return (
    <div className="bg-background text-foreground p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Rooms</h1>
        <Button onClick={handleAdd} className="bg-sky-800 text-white hover:bg-sky-900">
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

function sortableHeader(label: string) {
  return ({ column }: any) => {
    const sorted = column.getIsSorted()
    return (
      <Button variant="ghost" onClick={() => column.toggleSorting(sorted === "asc")}>
        {label}
        {sorted === "asc" && <ArrowUp className="ml-2 h-4 w-4" />}
        {sorted === "desc" && <ArrowDown className="ml-2 h-4 w-4" />}
        {!sorted && <ArrowUpDown className="ml-2 h-4 w-4" />}
      </Button>
    )
  }
}
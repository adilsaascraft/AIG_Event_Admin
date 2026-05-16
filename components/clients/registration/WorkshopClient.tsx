"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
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
} from "@/components/ui/alert-dialog";
import AddWorkshopForm from "@/components/forms/registration/AddWorkshopForm";
import { DataTable } from "@/components/DataTable";
import { WorkshopValues } from "@/validations/registrationSchema";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { fetchClient } from "@/lib/fetchClient";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

export default function WorkShopClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingWorkshop, setEditingWorkshop] = useState<
    (WorkshopValues & { _id?: string }) | null
  >(null);

  // ✅ Fetch workshops
  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/workshops`,
    fetcher
  );

  const workshops: (WorkshopValues & { _id: string })[] = useMemo(
    () => data?.data ?? [],
    [data]
  );

  // ✅ Add/Edit
  const handleAdd = () => {
    setEditingWorkshop(null);
    setSheetOpen(true);
  };

  const handleEdit = (w: WorkshopValues & { _id: string }) => {
    setEditingWorkshop(w);
    setSheetOpen(true);
  };

  // ✅ Delete
  const handleDelete = async (id: string) => {
    try {
      const res = await fetchClient(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/workshops/${id}`,
        { method: "DELETE" }
      );

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Delete failed");

      toast.warning("Workshop deleted successfully!", {
        description: getIndianFormattedDate(),
      });

      mutate(); // refresh list
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌");
    }
  };

  // ✅ Save callback
  const handleSave = async () => {
    setSheetOpen(false);
    setEditingWorkshop(null);
    await mutate();
  };

  // ✅ Table columns
  const columns: ColumnDef<WorkshopValues & { _id: string }>[] = [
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
      accessorKey: "workshopName",
      header: sortableHeader("Workshop Name"),
      cell: ({ row }) => {
        return (
          <span className="text-extrabold font-medium">{row.original.workshopName}</span>
        )
      }
    },
    {
      accessorKey: "workshopCategory",
      header: sortableHeader("Workshop Category"),
    },
    {
      accessorKey: "workshopRegistrationType",
      header: sortableHeader("Workshop Type"),
      cell: ({ row }) => {
        const type = row.original.workshopRegistrationType;
        const isPaid = type?.toLowerCase() === "paid";

        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${isPaid
                ? "bg-green-100 text-green-700 border-green-200"
                : "bg-sky-100 text-sky-700 border-sky-200"
              }`}
          >
            {isPaid ? "Paid" : "Free"}
          </span>
        );
      },
    },

    {
      accessorKey: "hallName",
      header: sortableHeader("Venue Name"),
    },
    {
      accessorKey: "amount",
      header: "Workshop Amount",
      cell: ({ row }) => (
        <span className="px-3 py-1 rounded-lg text-sm font-semibold bg-green-100 text-green-700 border border-green-200">
          {row.original.amount || 0}
        </span>
      ),
    },
    {
      accessorKey: "maxRegAllowed",
      header: "Maximum Registration Allowed",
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
      accessorKey: "status",
      header: sortableHeader("Status"),
      cell: ({ row }) => {
        const type = row.original.status;
        const isActive = type === "Active";

        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${isActive
                ? "bg-green-100 text-green-700 border-green-200"
                : "bg-red-100 text-red-700 border-red-200"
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
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEdit(row.original)}
          >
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
                  <span className="font-semibold">
                    {row.original.workshopName}
                  </span>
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
  ];

  // ✅ Loading / Error UI
  if (isLoading) return <EntitySkeleton title="Workshops" />;
  if (error)
    return <div className="p-4 text-red-600">Failed to load workshops</div>;

  return (
    <div className="bg-background text-foreground">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Workshops</h1>
        <Button
          onClick={handleAdd}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Add Workshop
        </Button>
      </div>

      {/* Table */}
      <DataTable data={workshops} columns={columns} />

      {/* Sheet (Drawer) */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingWorkshop ? "Edit Workshop" : "Add Workshop"}
            </h2>
          </div>

          <AddWorkshopForm
            eventId={eventId}
            defaultValues={
              editingWorkshop
                ? {
                  ...editingWorkshop,
                }
                : undefined
            }
            onSave={handleSave}
          />

        </SheetContent>
      </Sheet>
    </div>
  );
}

// ✅ Helper to DRY sortable headers
function sortableHeader(label: string) {
  const HeaderComponent = ({ column }: any) => {
    const sorted = column.getIsSorted();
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
    );
  };

  HeaderComponent.displayName = `SortableHeader(${label})`;
  return HeaderComponent;
}

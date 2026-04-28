"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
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

import AssignBoothForm from "@/components/forms/sponsor/AssignBoothForm";
import { DataTable } from "@/components/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";

import { fetchClient } from "@/lib/fetchClient";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { Checkbox } from "@/components/ui/checkbox";

export default function AssignBoothClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false);

  // ✅ Fetch Assigned Booths
  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/assign-booth`,
    fetcher
  );

  // ✅ Flatten data (IMPORTANT)
  const tableData = useMemo(() => {
    const raw = data?.data ?? [];

    return raw.flatMap((item: any) =>
      (item.sponsorId || []).map((s: any) => ({
        _id: item._id,
        sponsorId: s._id,
        sponsorName: s.sponsorName,
        contactPersonName: s.contactPersonName,
        email: s.email,
        mobile: s.mobile,

        boothId: item.sponsorBoothId?._id,
        booth: item.sponsorBoothId?.booth,
        hall: item.sponsorBoothId?.hall,
        stallType: item.sponsorBoothId?.stallType,

        createdAt: item.createdAt,
      }))
    );
  }, [data]);

  // ✅ Remove Sponsor from Booth
  const handleRemove = async (boothId: string, sponsorId: string) => {
    try {
      const res = await fetchClient(
        `${process.env.NEXT_PUBLIC_API_URL}/api/assign-booth/${boothId}/${sponsorId}`,
        { method: "DELETE" }
      );

      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      toast.success("Sponsor removed from booth", {
        description: getIndianFormattedDate(),
      });

      mutate();
    } catch (err: any) {
      toast.error(err.message || "Failed to remove");
    }
  };

  const handleSave = async () => {
    setSheetOpen(false);
    await mutate();
  };

  // ================= TABLE =================
  const columns: ColumnDef<any>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
        />
      ),
    },
    {
      accessorKey: "sponsorName",
      header: sortableHeader("Sponsor"),
    },
    {
      accessorKey: "contactPersonName",
      header: sortableHeader("Contact Person"),
    },
    {
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "mobile",
      header: "Mobile",
    },
    {
      accessorKey: "booth",
      header: sortableHeader("Booth"),
      cell: ({ row }) => (
        <span className="font-medium">
          {row.original.booth} ({row.original.hall})
        </span>
      ),
    },
    {
      accessorKey: "stallType",
      header: "Stall Type",
    },
    {
      accessorKey: "createdAt",
      header: sortableHeader("Assigned On"),
      cell: ({ row }) => (
        <span>
          {getIndianFormattedDate(new Date(row.original.createdAt))}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="sm" className="bg-sky-800 hover:bg-sky-900 text-white">
              Remove
            </Button>
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remove Sponsor?</AlertDialogTitle>
              <AlertDialogDescription>
                This will remove{" "}
                <span className="font-semibold">
                  {row.original.sponsorName}
                </span>{" "}
                from{" "}
                <span className="font-semibold">
                  {row.original.booth}
                </span>
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() =>
                  handleRemove(row.original.boothId, row.original.sponsorId)
                }
                className="bg-red-600 hover:bg-red-700"
              >
                Confirm
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ),
    },
  ];

  // ================= UI =================
  if (isLoading) return <EntitySkeleton title="Assigned Booths" />;
  if (error)
    return <div className="p-4 text-red-600">Failed to load assignments</div>;

  return (
    <div className="bg-background text-foreground">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Assigned Booths</h1>

        <Button
          onClick={() => setSheetOpen(true)}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Assign Booth
        </Button>
      </div>

      {/* TABLE */}
      <DataTable data={tableData} columns={columns} />

      {/* FORM SHEET */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">Assign Booth</h2>
          </div>

          <AssignBoothForm eventId={eventId} onSave={handleSave} />
        </SheetContent>
      </Sheet>
    </div>
  );
}

// ================= SORT HEADER =================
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
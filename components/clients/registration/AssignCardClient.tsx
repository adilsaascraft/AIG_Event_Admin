"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { DataTable } from "@/components/DataTable";
import AddAssignCardForm from "@/components/forms/registration/AddAssignCardForm";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import EntitySkeleton from "@/components/EntitySkeleton";

import { fetcher } from "@/lib/fetcher";

export default function AssignCardClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false);

  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/assign-profile`,
    fetcher
  );

  // =========================
  // ✅ FLATTEN CARD PROFILE DATA
  // =========================
  const tableData = useMemo(() => {
    const groups = data?.data ?? [];

    return groups.flatMap((group: any) =>
      (group.eventRegistrationId || []).map((reg: any) => ({
        ...reg,

        // inject card profile
        cardProfileName: group.cardProfileId?.CardProfileName,
        cardProfileId: group.cardProfileId?._id,
      }))
    );
  }, [data]);

  const handleFormSaved = async () => {
    setSheetOpen(false);
    await mutate();
  };

  // =========================
  // COLUMNS
  // =========================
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

    // ✅ Card Profile
    {
      header: sortableHeader("Card Profile"),
      accessorKey: "cardProfileName",
      cell: ({ row }) => (
        <span className="font-semibold text-sky-800">
          {row.original.cardProfileName}
        </span>
      ),
    },

    // ✅ Attendee Name
    {
      header: sortableHeader("Attendee"),
      accessorKey: "name",
      cell: ({ row }) => {
        const r = row.original;
        return (
          <div className="flex flex-col">
            <span className="font-medium">
              {r.prefix} {r.name}
            </span>
            <span className="text-xs text-gray-500">{r.regNum}</span>
          </div>
        );
      },
    },

    // ✅ Contact
    {
      header: sortableHeader("Contact"),
      accessorKey: "mobile",
      cell: ({ row }) => {
        const r = row.original;
        return (
          <div className="flex flex-col">
            <span className="font-semibold">{r.mobile}</span>
            <span className="text-xs text-gray-500">{r.email}</span>
          </div>
        );
      },
    },
  ];

  if (isLoading) return <EntitySkeleton title="Assigned Card Profiles" />;

  return (
    <div>
      {/* HEADER */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Assigned Card Profiles</h1>

        <Button
          onClick={() => setSheetOpen(true)}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Assign Card Profile
        </Button>
      </div>

      {/* TABLE */}
      <DataTable data={tableData} columns={columns} />

      {/* SHEET */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              Assign Card Profile
            </h2>
          </div>

          <AddAssignCardForm
            eventId={eventId}
            onSave={handleFormSaved}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}

// =========================
// SORTABLE HEADER
// =========================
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

  return HeaderComponent;
}
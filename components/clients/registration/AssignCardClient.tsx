"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { DataTable } from "@/components/DataTable";
import AddAssignCardForm from "@/components/forms/registration/AddAssignCardForm";
import { ColumnDef } from "@tanstack/react-table";
import {
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import EntitySkeleton from "@/components/EntitySkeleton";
import { ExportCsvButton } from "@/components/common/ExportCsvButton";

import { fetcher } from "@/lib/fetcher";
import { formatExcelDate } from "@/utils/date";

export default function AssignCardClient({
  eventId,
}: {
  eventId: string;
}) {
  const [sheetOpen, setSheetOpen] = useState(false);

  // ✅ EDIT STATE
  const [editingData, setEditingData] =
    useState<any>(null);

  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/updated-card-profile`,
    fetcher
  );

  // =========================
  // ✅ DIRECT TABLE DATA
  // =========================
  const tableData = useMemo(() => {
    return data?.data ?? [];
  }, [data]);

  // =========================
  // FORM SAVED
  // =========================
  const handleFormSaved = async () => {
    setSheetOpen(false);

    setEditingData(null);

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
          onCheckedChange={(v) =>
            table.toggleAllPageRowsSelected(!!v)
          }
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) =>
            row.toggleSelected(!!v)
          }
        />
      ),
    },

    // =========================
    // CARD PROFILE
    // =========================
    {
      header: sortableHeader("Badge Card Profile Name"),
      accessorKey: "cardProfileId.CardProfileName",

      cell: ({ row }) => (
        <span className="font-semibold text-sky-800">
          {
            row.original.cardProfileId
              ?.CardProfileName
          }
        </span>
      ),
    },

    // =========================
    // ATTENDEE
    // =========================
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

            <span className="text-xs text-gray-500">
              {r.regNum}
            </span>
          </div>
        );
      },
    },

    // =========================
    // CONTACT
    // =========================
    {
      header: sortableHeader("Contact"),
      accessorKey: "mobile",

      cell: ({ row }) => {
        const r = row.original;

        return (
          <div className="flex flex-col">
            <span className="font-semibold">
              {r.mobile}
            </span>

            <span className="text-xs text-gray-500">
              {r.email}
            </span>
          </div>
        );
      },
    },

    // =========================
    // ACTIONS
    // =========================
    {
      id: "actions",
      header: "Actions",

      cell: ({ row }) => {
        return (
          <Button
            size="sm"
            className="bg-sky-800 hover:bg-sky-900 text-white"
            onClick={() => {
              setEditingData({
                eventRegistrationId:
                  row.original._id,

                cardProfileId:
                  row.original.cardProfileId?._id,
              });

              setSheetOpen(true);
            }}
          >
            Edit
          </Button>
        );
      },
    },
  ];

  // =========================
  // LOADING
  // =========================
  if (isLoading) {
    return (
      <EntitySkeleton title="Assigned Card Profiles" />
    );
  }

  return (
    <div>
      {/* ========================= */}
      {/* HEADER */}
      {/* ========================= */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">
          Assigned Badge Card Profiles
        </h1>

        <div className="flex gap-2">
          {/* ========================= */}
          {/* CSV EXPORT */}
          {/* ========================= */}
          <ExportCsvButton
            endpoint={`/api/event-admin/events/${eventId}/updated-card-profile`}
            fileName="Assigned_Card_Profiles"
            transform={(res) => {
              const registrations =
                res.data || [];

              return registrations.map(
                (reg: any) => ({
                  CardProfile:
                    reg.cardProfileId
                      ?.CardProfileName || "",

                  RegistrationNumber:
                    reg.regNum,

                  Prefix: reg.prefix,

                  Name: reg.name,

                  Email: reg.email,

                  Mobile: reg.mobile,

                  CreatedAt:
                    formatExcelDate(
                      reg.createdAt
                    ),
                })
              );
            }}
          />

          {/* ========================= */}
          {/* ADD BUTTON */}
          {/* ========================= */}
          <Button
            onClick={() => {
              setEditingData(null);
              setSheetOpen(true);
            }}
            className="bg-sky-800 text-white hover:bg-sky-900"
          >
            + Assign Card Profile
          </Button>
        </div>
      </div>

      {/* ========================= */}
      {/* TABLE */}
      {/* ========================= */}
      <DataTable
        data={tableData}
        columns={columns}
      />

      {/* ========================= */}
      {/* SHEET */}
      {/* ========================= */}
      <Sheet
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open);

          if (!open) {
            setEditingData(null);
          }
        }}
      >
        <SheetContent className="w-[600px]">
          {/* HEADER */}
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingData
                ? "Edit Card Profile"
                : "Assign Card Profile"}
            </h2>
          </div>

          {/* FORM */}
          <AddAssignCardForm
            eventId={eventId}
            onSave={handleFormSaved}
            defaultValues={editingData}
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
  const HeaderComponent = ({
    column,
  }: any) => {
    const sorted = column.getIsSorted();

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
    );
  };

  return HeaderComponent;
}


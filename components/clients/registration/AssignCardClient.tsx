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
import { ExportCsvButton } from "@/components/common/ExportCsvButton";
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

import { fetcher } from "@/lib/fetcher";
import { fetchClient } from "@/lib/fetchClient";
import { toast } from "sonner";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { formatExcelDate } from "@/utils/date";

export default function AssignCardClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false);

  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/assign-profile`,
    fetcher
  );

  // =========================
  // ✅ FIXED FLATTEN (IMPORTANT)
  // =========================
  const tableData = useMemo(() => {
    const groups = data?.data ?? [];

    return groups.flatMap((group: any) =>
      (group.eventRegistrationId || []).map((reg: any) => ({
        ...reg,

        // ✅ IMPORTANT
        assignmentId: group._id,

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
  // ✅ REMOVE HANDLER
  // =========================
  const handleRemove = async (assignmentId: string, registrationId: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Unauthorized");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/assign-profile/${assignmentId}/remove`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            registrationId, // ✅ REMOVE ONLY THIS USER
          }),
        }
      );

      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      toast.warning("Card profile removed successfully!", {
        description: getIndianFormattedDate(),
      });

      mutate();
    } catch (err: any) {
      toast.error(err.message || "Failed to remove ❌");
    }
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

    // Card Profile
    {
      header: sortableHeader("Card Profile Name"),
      accessorKey: "cardProfileName",
      cell: ({ row }) => (
        <span className="font-semibold text-sky-800">
          {row.original.cardProfileName}
        </span>
      ),
    },

    // Attendee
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

    // Contact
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

    // =========================
    // ✅ ACTION COLUMN
    // =========================
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const registrationId = row.original._id;
        const assignmentId = row.original.assignmentId;



        return (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" className="bg-sky-800 hover:bg-sky-900 text-white">
                Remove
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Remove User?
                </AlertDialogTitle>

                <AlertDialogDescription>
                  Remove{" "}
                  <span className="font-semibold">
                    {row.original.prefix} {row.original.name}
                  </span>{" "}
                  from{" "}
                  <span className="font-semibold">
                    {row.original.cardProfileName}
                  </span>.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>

                <AlertDialogAction
                  className="bg-red-600 hover:bg-red-700 text-white"
                  onClick={() => handleRemove(assignmentId, registrationId)}
                >
                  Confirm
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        );
      },
    }
  ];

  if (isLoading) return <EntitySkeleton title="Assigned Card Profiles" />;

  return (
    <div>
      {/* HEADER */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Assigned Card Profiles</h1>

        <div className="flex gap-2">
          {/* ✅ CSV EXPORT */}
          <ExportCsvButton
            endpoint={`/api/events/${eventId}/assign-profile`}
            fileName="Assigned_Card_Profiles"
            transform={(res) => {
              const groups = res.data || [];

              return groups.flatMap((group: any) =>
                (group.eventRegistrationId || []).map((reg: any) => ({
                  // ✅ Card Profile
                  CardProfile: group.cardProfileId?.CardProfileName || "",

                  // ✅ Attendee
                   RegistrationNumber: reg.regNum,
                  Prefix: reg.prefix,
                  Name: reg.name,
                  

                  Email: reg.email,
                  Mobile: reg.mobile,

                  // ✅ Meta (optional)
                    CreatedAt: formatExcelDate(group.createdAt)
                }))
              );
            }}
          />

          <Button
            onClick={() => setSheetOpen(true)}
            className="bg-sky-800 text-white hover:bg-sky-900"
          >
            + Assign Card Profile
          </Button>
        </div>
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
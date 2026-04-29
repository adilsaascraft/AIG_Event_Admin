"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { DataTable } from "@/components/DataTable";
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
import { toast } from "sonner";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { formatExcelDate } from "@/utils/date";
import AddTransferAccomodationForm from "@/components/forms/accomodation/AddTransferAccomodationForm";

export default function AssignCardClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false);

  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/assign-accomodation-services`,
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

        sponsorName: group.sponsorId?.sponsorName,
        contactPersonName: group.sponsorId?.contactPersonName,
        sponsorEmail: group.sponsorId?.email,
        sponsorMobile: group.sponsorId?.mobile,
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
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/assign-accomodation-services/${assignmentId}/remove`,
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

      toast.warning("Transfer Accomodation removed successfully!", {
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

    // Sponsor Name
    {
      header: sortableHeader("Sponsor Name"),
      accessorKey: "sponsorName",
      cell: ({ row }) => (
        <span className="font-semibold text-sky-800">
          {row.original.sponsorName}
        </span>
      ),
    },

    {
      header: sortableHeader("Sponsor Contact Person"),
      accessorKey: "contactPersonName", // ✅ primary accessor for sorting

      cell: ({ row }) => {
        const r = row.original;

        return (
          <div className="flex flex-col">
            <span className="font-medium">{r.contactPersonName}</span>
            <span className="text-xs text-gray-500">{r.sponsorEmail}</span>
            <span className="text-xs text-gray-500">{r.sponsorMobile}</span>
          </div>
        );
      },
    },

    // Attendee
    {
      header: sortableHeader("Attendee Name"),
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
      header: sortableHeader("Attendee Contact"),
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
                  Remove Travel?
                </AlertDialogTitle>

                <AlertDialogDescription>
                  Remove{" "}
                  <span className="font-semibold">
                    {row.original.prefix} {row.original.name}
                  </span>{" "}
                  from{" "}
                  <span className="font-semibold">
                    {row.original.sponsorName}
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
        <h1 className="text-2xl font-bold">Transferred Accomodation</h1>

        <div className="flex gap-2">
          {/* ✅ CSV EXPORT */}
          <ExportCsvButton
            endpoint={`/api/events/${eventId}/assign-accomodation-services`}
            fileName="Transferred_Travel"
            transform={(res) => {
              const groups = res.data || [];

              return groups.flatMap((group: any) =>
                (group.eventRegistrationId || []).map((reg: any) => ({
                  // ✅ Sponsor
                  SponsorName: group.sponsorId?.sponsorName || "",

                  // ✅ Sponsor Contact
                  ContactPerson: group.sponsorId?.contactPersonName || "",
                  ContactPersonEmail: group.sponsorId?.email || "",
                  ContactPersonMobile: group.sponsorId?.mobile || "",

                  // ✅ Attendee
                  AttendeeRegNo: reg.regNum,
                  AttendeeName: `${reg.prefix || ""} ${reg.name || ""}`.trim(),

                  // ✅ Contact
                  AttendeeEmail: reg.email,
                  AttendeeMobile: reg.mobile,

                  // ✅ Excel-safe IST date
                  CreatedAt: formatExcelDate(group.createdAt),
                }))
              );
            }}
          />

          <Button
            onClick={() => setSheetOpen(true)}
            className="bg-sky-800 text-white hover:bg-sky-900"
          >
            + Add Transfer Accomodation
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
              Add Transfer Accomodation
            </h2>
          </div>

          <AddTransferAccomodationForm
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
"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { DataTable } from "@/components/DataTable";
import AddAssignTravelForm from "@/components/forms/travel/AddAssignTravelForm";
import { ExportCsvButton } from "@/components/common/ExportCsvButton";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "../../EntitySkeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { formatExcelDate } from "@/utils/date";

export default function AssignTravelClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [removeData, setRemoveData] = useState<{
    assignId: string;
    travelId: string;
  } | null>(null);

  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/summary`,
    fetcher
  );

  // =========================
  // 🔥 NORMALIZE + FLATTEN
  // =========================
  const tableData = useMemo(() => {
    const groups = data?.data ?? [];

    return groups.flatMap((group: any) => {
      // 🔥 detect team type
      const team =
        group.marketingTeamId ||
        group.eventAdminId ||
        group.otherTeamId ||
        {};

      const teamType = group.marketingTeamId
        ? "Marketing Team"
        : group.eventAdminId
          ? "Academic Team"
          : group.otherTeamId
            ? "Other Team"
            : "N/A";

      return (group.travelIds || []).map((t: any) => ({
        ...t,

        // 👇 inject unified team info
        teamName:
          team.contactPersonName ||
          team.name ||
          "N/A",

        teamEmail:
          team.contactPersonEmail ||
          team.email ||
          "N/A",

        teamMobile:
          team.contactPersonMobile ||
          team.mobile ||
          "N/A",

        companyName: team.companyName || "N/A",
        teamType,
        assignId: group._id,
        travelId: t._id, // 👈 needed for remove API
      }));
    });
  }, [data]);

  const handleFormSaved = async () => {
    setSheetOpen(false);
    await mutate();
  };

  // =========================
  // REMOVE API
  // =========================
  const handleRemove = async () => {
    if (!removeData) return;

    try {
      const token = localStorage.getItem("token");

      toast.loading("Removing assignment...");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/assign/${removeData.assignId}/remove`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json", // ✅ IMPORTANT
          },
          body: JSON.stringify({
            travelId: removeData.travelId, // ✅ THIS WAS MISSING
          }),
        }
      );

      const json = await res.json();
      if (!res.ok) throw new Error(json.message);

      toast.dismiss();
      toast.success("Travel removed successfully");

      setRemoveData(null);
      await mutate();
    } catch (err: any) {
      toast.dismiss();
      toast.error(err.message || "Failed to remove");
    }
  };

  // =========================
  // HELPERS
  // =========================
  const getReg = (row: any) => row.original?.eventRegistrationId ?? null;
  const getAgent = (row: any) => row.original?.travelAgentId ?? null;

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

    // ================= TEAM =================
    {
      header: sortableHeader("Team Info"),
      accessorKey: "teamName",
      cell: ({ row }) => {
        const d = row.original;

        return (
          <div className="flex flex-col">
            <span className="font-medium">
              {d.teamName} ({d.teamType})
            </span>
            <span className="text-xs text-gray-500">
              {d.teamMobile}
            </span>
            <span className="text-xs text-gray-500">
              {d.teamEmail}
            </span>
            <span className="text-xs text-gray-400">
              {d.companyName || "N/A"}
            </span>
          </div>
        );
      },
    },

    // ================= ATTENDEE =================
    {
      header: sortableHeader("Attendee"),
      accessorKey: "eventRegistrationId.name",
      cell: ({ row }) => {
        const reg = getReg(row);
        if (!reg) return "N/A";

        return (
          <div className="font-medium">
            {reg.prefix} {reg.name}
            <div className="text-sm text-muted-foreground">
              {reg.regNum}
            </div>
          </div>
        );
      },
    },

    {
      header: sortableHeader("Contact"),
      accessorKey: "eventRegistrationId.mobile",
      cell: ({ row }) => {
        const reg = getReg(row);
        if (!reg) return "N/A";

        return (
          <div className="flex flex-col">
            <span className="font-semibold">{reg.mobile}</span>
            <span className="text-xs text-gray-500">
              {reg.email}
            </span>
          </div>
        );
      },
    },

    // ================= ARRIVAL =================
    {
      header: sortableHeader("Arrival"),
      accessorKey: "arrivalPickupDateTime",
      cell: ({ row }) => {
        const d = row.original;

        return (
          <div className="flex flex-col">
            <span>
              {getIndianFormattedDate(
                new Date(d.arrivalPickupDateTime)
              )}
            </span>
            <span className="text-xs text-gray-500">
              {d.arrivalPickupPoint} → {d.arrivalDropOffPoint}
            </span>
          </div>
        );
      },
    },

    // ================= DEPARTURE =================
    {
      header: sortableHeader("Departure"),
      accessorKey: "departurePickupDateTime",
      cell: ({ row }) => {
        const d = row.original;

        return (
          <div className="flex flex-col">
            <span>
              {getIndianFormattedDate(
                new Date(d.departurePickupDateTime)
              )}
            </span>
            <span className="text-xs text-gray-500">
              {d.departurePickupPoint} → {d.departureDropOffPoint}
            </span>
          </div>
        );
      },
    },

    // ================= AGENT =================
    {
      header: sortableHeader("Agent"),
      accessorKey: "travelAgentId.agentName",
      cell: ({ row }) => {
        const agent = getAgent(row);
        if (!agent) return "N/A";

        return (
          <div>
            {agent.agentName}
            <div className="text-xs text-gray-500">
              {agent.mobile}
            </div>
          </div>
        );
      },
    },

    // ================= ACTION =================
    {
      header: "Action",
      cell: ({ row }) => (
        <Button
          className="bg-sky-800 hover:bg-sky-900"
          variant="destructive"
          size="sm"
          onClick={() =>
            setRemoveData({
              assignId: row.original.assignId,
              travelId: row.original.travelId,
            })
          }
        >
          Remove
        </Button>
      ),
    },
  ];

  if (isLoading) return <EntitySkeleton title="Assigned Travels" />;

  return (
    <div>
      {/* HEADER */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Assigned Travels</h1>

        <div className="flex gap-2">
          {/* ✅ CSV EXPORT */}
          <ExportCsvButton
            endpoint={`/api/event-admin/events/${eventId}/summary`}
            fileName="Assigned_Travels"
            transform={(res) => {
              const groups = res.data || [];

              return groups.flatMap((group: any) => {
                const team =
                  group.marketingTeamId ||
                  group.eventAdminId ||
                  group.otherTeamId ||
                  {};

                const teamType = group.marketingTeamId
                  ? "Marketing Team"
                  : group.eventAdminId
                    ? "Academic Team"
                    : group.otherTeamId
                      ? "Other Team"
                      : "N/A";

                return (group.travelIds || []).map((t: any) => {
                  const reg = t.eventRegistrationId || {};
                  const agent = t.travelAgentId || {};

                  return {
                    // ✅ Team
                    TeamType: teamType,
                    TeamName:
                      team.contactPersonName ||
                      team.name ||
                      "",
                    TeamEmail:
                      team.contactPersonEmail ||
                      team.email ||
                      "",
                    TeamMobile:
                      team.contactPersonMobile ||
                      team.mobile ||
                      "",

                    // ✅ Attendee
                    RegNo: reg.regNum,
                    Name: `${reg.prefix || ""} ${reg.name || ""}`.trim(),
                    Email: reg.email,
                    Mobile: reg.mobile,

                    // ✅ Agent
                    AgentName: agent.agentName,
                    AgentMobile: agent.mobile,
                    AgentCompany: agent.company,

                    // ✅ Arrival
                    ArrivalDateTime: formatExcelDate(
                      t.arrivalPickupDateTime
                    ),
                    ArrivalRoute: `${t.arrivalPickupPoint || ""} → ${t.arrivalDropOffPoint || ""}`,

                    // ✅ Departure
                    DepartureDateTime: formatExcelDate(
                      t.departurePickupDateTime
                    ),
                    DepartureRoute: `${t.departurePickupPoint || ""} → ${t.departureDropOffPoint || ""}`,
                  };
                });
              });
            }}
          />

          <Button
            onClick={() => setSheetOpen(true)}
            className="bg-sky-800 hover:bg-sky-900"
          >
            + Assign Travel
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
              Assign Travel
            </h2>
          </div>
          <AddAssignTravelForm
            eventId={eventId}
            onSave={handleFormSaved}
          />
        </SheetContent>
      </Sheet>

      {/* ALERT DIALOG */}
      <AlertDialog open={!!removeData}
        onOpenChange={() => setRemoveData(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Remove Assignment?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the assigned travel permanently.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemove} className="bg-red-600 hover:bg-red-700">
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// =========================
// SORT HEADER
// =========================
function sortableHeader(label: string) {
  return ({ column }: any) => {
    const sorted = column.getIsSorted();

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
    );
  };
}
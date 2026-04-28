"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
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
import { ExportCsvButton } from "@/components/common/ExportCsvButton";
import AddAllTravelForm from "@/components/forms/travel/AddAllTravelForm";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";

import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import { fetchClient } from '@/lib/fetchClient'
import EntitySkeleton from "../../EntitySkeleton";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

export default function AllTravelAgentsClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false);

  const [editingAgent, setEditingAgent] = useState<any | null>(null);

  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/travel`,
    fetcher
  );

  const travelData = useMemo(() => data?.data ?? [], [data]);

  const handleAdd = () => {
    setEditingAgent(null);
    setSheetOpen(true);
  };

  const handleEdit = (agent: any) => {
    setEditingAgent(agent);
    setSheetOpen(true);
  };

  const handleFormSaved = async () => {
    setSheetOpen(false);
    setEditingAgent(null);
    await mutate();
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetchClient(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/travel/${id}`,
        { method: "DELETE" }
      );
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Delete failed");

      toast.warning("Added travel deleted successfully!", {
        description: getIndianFormattedDate(),
      });

      await mutate();
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  const getReg = (row: any) => row.original?.eventRegistrationId ?? null;
  const getAgent = (row: any) => row.original?.travelAgentId ?? null;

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
      enableSorting: false,
      enableHiding: false,
    },

    {
  header: sortableHeader("Attendee Name"),
  accessorKey: "fullName",
  cell: ({ row }) => {
    const reg = getReg(row);

    const fullName = row.original?.fullName || "N/A";

    return (
      <div className="flex flex-col">
        <span className="font-medium">{fullName}</span>

        <span className="text-xs text-gray-500">
          {reg?.regNum || "No Reg No"}
        </span>
      </div>
    );
  },
},

    {
      header: sortableHeader("Contact"),
      accessorKey: "eventRegistrationId.mobile",
      cell: ({ row }) => {
        const reg = getReg(row);

        if (!reg) {
          return <span className="text-muted-foreground">No Contact</span>;
        }

        return (
          <div className="flex flex-col">
            <span className="font-semibold">{reg.mobile ?? "N/A"}</span>
            <span className="text-xs text-gray-600">{reg.email ?? "N/A"}</span>
          </div>
        );
      },
    },
    {
      header: sortableHeader("Arrival Time"),
      accessorKey: "arrivalPickupDateTime",
      cell: ({ row }) => {
        const dt = row.original?.arrivalPickupDateTime;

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
      header: sortableHeader("Arrival Pickup"),
      accessorKey: "arrivalPickupPoint",
      cell: ({ row }) => (
        <span>{row.original?.arrivalPickupPoint ?? "N/A"}</span>
      ),
    },

    {
      header: sortableHeader("Arrival Type"),
      accessorKey: "arrivalPickupPointType",
      cell: ({ row }) => (
        <span>{row.original?.arrivalPickupPointType ?? "N/A"}</span>
      ),
    },

    {
      header: sortableHeader("Arrival Drop"),
      accessorKey: "arrivalDropOffPoint",
      cell: ({ row }) => (
        <span>{row.original?.arrivalDropOffPoint ?? "N/A"}</span>
      ),
    },

    {
      header: sortableHeader("Departure Time"),
      accessorKey: "departurePickupDateTime",
      cell: ({ row }) => {
        const dt = row.original?.departurePickupDateTime;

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
      header: sortableHeader("Departure Pickup"),
      accessorKey: "departurePickupPoint",
      cell: ({ row }) => (
        <span>{row.original?.departurePickupPoint ?? "N/A"}</span>
      ),
    },

    {
      header: sortableHeader("Departure Type"),
      accessorKey: "departurePickupPointType",
      cell: ({ row }) => (
        <span>{row.original?.departurePickupPointType ?? "N/A"}</span>
      ),
    },

    {
      header: sortableHeader("Departure Drop"),
      accessorKey: "departureDropOffPoint",
      cell: ({ row }) => (
        <span>{row.original?.departureDropOffPoint ?? "N/A"}</span>
      ),
    },

    {
      header: sortableHeader("Agent / Company"),
      accessorKey: "travelAgentId.agentName",
      cell: ({ row }) => {
        const agent = getAgent(row);

        if (!agent) {
          return <span className="text-muted-foreground">No Agent</span>;
        }

        return (
          <div className="flex flex-col leading-tight">
            <span className="font-medium">
              {agent.agentName ?? "N/A"}{" "}
              {agent.company ? `(${agent.company})` : ""}
            </span>

            <div className="text-xs text-gray-500 space-y-[2px]">
              {agent.email && <div>{agent.email}</div>}
              {agent.mobile && <div>{agent.mobile}</div>}
            </div>
          </div>
        );
      },
    },

    {
  header: "Uploaded Document",
  accessorKey: "idUpload",
  cell: ({ row }) => {
    const url = row.original?.idUpload;

    if (!url) {
      return <span className="text-muted-foreground">No File</span>;
    }

    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 underline text-sm"
      >
        View Document
      </a>
    );
  },
},

    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const id = row.original?._id;

        return (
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
                <Button
                  className="bg-sky-800 hover:bg-sky-900 text-white"
                  size="sm"
                  disabled={!id}
                >
                  Delete
                </Button>
              </AlertDialogTrigger>

              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Travel?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action will permanently delete this travel booking.
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-red-700 hover:bg-red-800 text-white"
                    onClick={() => id && handleDelete(id)}
                  >
                    Confirm
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        );
      },
    },
  ];

  if (isLoading) return <EntitySkeleton title="Travel Agents" />;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">All Travels</h1>

        <div className="flex gap-2">
          {/* ✅ EXPORT CSV */}
          <ExportCsvButton
            endpoint={`/api/events/${eventId}/travel`}
            fileName="Travel_List"
            transform={(res) => {
              const rows = res.data || [];

              return rows.map((r: any) => {
                const reg = r.eventRegistrationId || {};
                const agent = r.travelAgentId || {};

                return {
                  // ✅ Registration
                  regNum: reg.regNum,
                  Name: r.fullName || "",
                  Email: reg.email,
                  Mobile: reg.mobile,
                  Category: reg.registrationSlabId?.slabName || "",

                  // ✅ Arrival
                  ArrivalDateTime: r.arrivalPickupDateTime
                    ? getIndianFormattedDate(new Date(r.arrivalPickupDateTime))
                    : "",
                  ArrivalPickup: r.arrivalPickupPoint,
                  ArrivalType: r.arrivalPickupPointType,
                  ArrivalDrop: r.arrivalDropOffPoint,

                  // ✅ Departure
                  DepartureDateTime: r.departurePickupDateTime
                    ? getIndianFormattedDate(new Date(r.departurePickupDateTime))
                    : "",
                  DeparturePickup: r.departurePickupPoint,
                  DepartureType: r.departurePickupPointType,
                  DepartureDrop: r.departureDropOffPoint,

                  // ✅ Agent
                  AgentName: agent.agentName,
                  AgentCompany: agent.company,
                  AgentMobile: agent.mobile,

                  DocumentURL: r.idUpload || "",

                  // ✅ Meta
                  CreatedAt: r.createdAt
                    ? new Date(r.createdAt).toLocaleString()
                    : "",
                };
              });
            }}
          />

          <Button
            onClick={handleAdd}
            className="bg-sky-800 text-white hover:bg-sky-900"
          >
            + Add New Travel
          </Button>
        </div>
      </div>

      {/* Table */}
      <DataTable data={travelData} columns={columns} />

      {/* Drawer Form */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingAgent ? "Edit Travel" : "Add New Travel"}
            </h2>
          </div>

          <AddAllTravelForm
            eventId={eventId}
            defaultValues={editingAgent || undefined}
            onSave={handleFormSaved}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}

// --- Sortable Header Helper ---
function sortableHeader(label: string) {
  const HeaderComponent = ({ column }: any) => {
    const sorted = column.getIsSorted();
    return (
      <Button variant="ghost" onClick={() => column.toggleSorting(sorted === "asc")}>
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

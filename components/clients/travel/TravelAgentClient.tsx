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
import AddTravelAgentForm from "@/components/forms/travel/AddTravelAgentForm";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";

import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import { fetchClient } from "@/lib/fetchClient";
import EntitySkeleton from "../../EntitySkeleton";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

// tabs
const tabs = ["Active", "Inactive", "All"] as const;

export default function AllTravelAgentsClient({ eventId }: { eventId: string }) {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Active");
  const [sheetOpen, setSheetOpen] = useState(false);

  const [editingAgent, setEditingAgent] = useState<any | null>(null);

  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/travel-agents`,
    fetcher
  );

  const agents = useMemo(() => data?.data ?? [], [data]);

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
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/travel-agents/${id}`,
        { method: 'DELETE' }
      )
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Delete failed");

      toast("Travel Agent deleted successfully!", {
        description: getIndianFormattedDate(),
      });

      await mutate();
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  // TABLE COLUMNS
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

    // Name
    {
      accessorKey: "agentName",
      header: sortableHeader("Agent Name"),
      cell: ({ row }) => (
        <span className="font-medium">{row.original.agentName}</span>
      ),
    },

    // Company
    {
      accessorKey: "company",
      header: sortableHeader("Company"),
      cell: ({ row }) => <span>{row.original.company}</span>,
    },

    // City
    {
      accessorKey: "city",
      header: sortableHeader("City"),
      cell: ({ row }) => <span>{row.original.city}</span>,
    },

    // Mobile
    {
      accessorKey: "mobile",
      header: sortableHeader("Mobile"),
      cell: ({ row }) => <span>{row.original.mobile}</span>,
    },

    // Email
    {
      accessorKey: "email",
      header: sortableHeader("Email"),
      cell: ({ row }) => <span>{row.original.email}</span>,
    },

    // Status
    {
      accessorKey: "status",
      header: sortableHeader("Status"),
      cell: ({ row }) => {
        const status = row.original.status;
        const active = status === "Active";

        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              active ? "text-green-800 bg-green-100" : "text-red-800 bg-red-100"
            }`}
          >
            {status}
          </span>
        );
      },
    },

    // Actions
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => handleEdit(row.original)}>
            Edit
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button className="bg-sky-800 hover:bg-sky-900 text-white" size="sm">
                Delete
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Travel Agent?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action will permanently delete{" "}
                  <span className="font-semibold">{row.original.agentName}</span>.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-red-700 hover:bg-red-800 text-white"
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

  const filtered = useMemo(() => {
    switch (activeTab) {
      case "Active":
        return agents.filter((a: any) => a.status === "Active");
      case "Inactive":
        return agents.filter((a: any) => a.status === "Inactive");
      default:
        return agents;
    }
  }, [activeTab, agents]);

  if (isLoading) return <EntitySkeleton title="Travel Agents" />;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
  <h1 className="text-2xl font-bold">Travel Agents</h1>

  <div className="flex gap-2">
    {/* ✅ CSV EXPORT */}
    <ExportCsvButton
      endpoint={`/api/events/${eventId}/travel-agents`}
      fileName="Travel_Agents"
      transform={(res) => {
        const rows = res.data || [];

        return rows.map((agent: any) => ({
          AgentName: agent.agentName,
          Email: agent.email,
          Mobile: agent.mobile,
          Company: agent.company,
          City: agent.city,
          Status: agent.status,
          CreatedAt: agent.createdAt
            ? new Date(agent.createdAt).toLocaleString()
            : "",
        }));
      }}
    />

    <Button
      onClick={handleAdd}
      className="bg-sky-800 text-white hover:bg-sky-900"
    >
      + Add Travel Agent
    </Button>
  </div>
</div>

      {/* Tabs */}
      <div className="flex gap-6 mb-4 text-sm border-b">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2 border-b-2 ${
              tab === activeTab
                ? "border-sky-800 text-sky-800 font-semibold"
                : "border-transparent"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Table */}
      <DataTable data={filtered} columns={columns} />

      {/* Drawer Form */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingAgent ? "Edit Travel Agent" : "Add Travel Agent"}
            </h2>
          </div>

          <AddTravelAgentForm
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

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

export default function AssignTravelClient({ eventId }: { eventId: string }) {
 const [sheetOpen, setSheetOpen] = useState(false);

 const { data, isLoading, mutate } = useSWR(
  `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/marketing-team-summary`,
  fetcher
 );

 // =========================
 // 🔥 FLATTEN DATA
 // =========================
 const tableData = useMemo(() => {
  const groups = data?.data ?? [];

  return groups.flatMap((group: any) =>
   group.travels.map((t: any) => ({
    ...t,

    // 👇 Inject marketing team into each row
    marketingName: group.marketingTeam.contactPersonName,
    marketingMobile: group.marketingTeam.contactPersonMobile,
   }))
  );
 }, [data]);

 const handleFormSaved = async () => {
  setSheetOpen(false);
  await mutate();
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
   header: sortableHeader("Marketing Person"),
   accessorKey: "marketingName",
   cell: ({ row }) => (
    <div className="flex flex-col">
     <span className="font-medium">{row.original.marketingName}</span>
     <span className="text-xs text-gray-500">
      {row.original.marketingMobile}
     </span>
    </div>
   ),
  },

  {
  header: sortableHeader("Attendee Name"),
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
      <span className="text-xs text-gray-500">{reg.email}</span>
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
   header: sortableHeader("Arrival Route"),
   accessorKey: "arrivalPickupPoint",
   cell: ({ row }) => {
    const d = row.original;
    return (
     <span>
      {d.arrivalPickupPoint} → {d.arrivalDropOffPoint}
     </span>
    );
   },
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
   header: sortableHeader("Departure Route"),
   accessorKey: "departurePickupPoint",
   cell: ({ row }) => {
    const d = row.original;
    return (
     <span>
      {d.departurePickupPoint} → {d.departureDropOffPoint}
     </span>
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
     <div className="font-medium">
      {agent.agentName} <br />
      <span className="text-xs text-gray-500">{agent.mobile}</span>
     </div>
    );
   },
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
      endpoint={`/api/event-admin/events/${eventId}/marketing-team-summary`}
      fileName="Assigned_Travels"
      transform={(res) => {
       const groups = res.data || [];

       return groups.flatMap((group: any) =>
        (group.travels || []).map((t: any) => {
         const reg = t.eventRegistrationId || {};
         const agent = t.travelAgentId || {};
         const marketing = group.marketingTeam || {};

         return {
          // ✅ Marketing
          "Marketing Team Name": marketing.contactPersonName,
          "Marketing Team Mobile": marketing.contactPersonMobile,
          "Company Name": marketing.companyName,

          // ✅ Delegate
          "Traveller Name": `${reg.prefix || ""} ${reg.name || ""}`.trim(),
          Email: reg.email,
          Mobile: reg.mobile,

          // ✅ Arrival
          ArrivalDate: t.arrivalPickupDate,
          ArrivalTime: t.arrivalPickupTime,
          ArrivalRoute: `${t.arrivalPickupPoint || ""} - ${t.arrivalDropOffPoint || ""}`,
          ArrivalType: t.arrivalPickupPointType,

          // ✅ Departure
          DepartureDate: t.departurePickupDate,
          DepartureTime: t.departurePickupTime,
          DepartureRoute: `${t.departurePickupPoint || ""} - ${t.departureDropOffPoint || ""}`,
          DepartureType: t.departurePickupPointType,

          // ✅ Agent
          AgentName: agent.agentName,
          AgentMobile: agent.mobile,

          // ✅ Meta
          CreatedAt: t.createdAt
           ? new Date(t.createdAt).toLocaleString()
           : "",
         };
        })
       );
      }}
     />

     <Button
      onClick={() => setSheetOpen(true)}
      className="bg-sky-800 text-white hover:bg-sky-900"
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
      <h2 className="text-xl font-semibold">Assign Travel</h2>
     </div>

     <AddAssignTravelForm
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
"use client";

import useSWR from "swr";
import { useMemo } from "react";
import { ExportCsvButton } from "@/components/common/ExportCsvButton";
import {
 Card,
 CardContent,
 CardHeader,
 CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { DataTable } from "@/components/DataTable";
import {
 Tooltip,
 TooltipContent,
 TooltipProvider,
 TooltipTrigger,
} from "@/components/ui/tooltip";
import { Checkbox } from "@/components/ui/checkbox";
import { fetchClient } from "@/lib/fetchClient"; // ✅ IMPORTANT
import { Skeleton } from "@/components/ui/skeleton";

// ✅ use authenticated fetcher
const fetcher = (url: string) =>
 fetchClient(url).then((res) => res.json());

export default function SponsorSummaryClient({
 eventId,
}: {
 eventId: string;
}) {
 // ----------------------
 // API Call
 // ----------------------
 const { data, isLoading } = useSWR(
  eventId
   ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/sponsors/summary`
   : null,
  fetcher
 );

 const summary = data?.data;

 // ----------------------
 // Extract Data
 // ----------------------
 const sponsors = summary?.sponsors;
 const reg = summary?.registrationQuota;
 const acc = summary?.accomodationQuota;
 const travel = summary?.travelQuota;

 const sponsorBreakdown = useMemo(
  () => summary?.sponsorBreakdown ?? [],
  [summary]
 );

 // ----------------------
 // Percentages
 // ----------------------
 const regPercent = reg?.total
  ? (reg.used / reg.total) * 100
  : 0;

 const accPercent = acc?.total
  ? (acc.used / acc.total) * 100
  : 0;

 const travelPercent = travel?.total
  ? (travel.used / travel.total) * 100
  : 0;

 // ----------------------
 // Table Columns
 // ----------------------
 const columns = [
  {
   id: "select",
   header: ({ table }: any) => (
    <Checkbox
     checked={table.getIsAllPageRowsSelected()}
     onCheckedChange={(value) =>
      table.toggleAllPageRowsSelected(!!value)
     }
    />
   ),
   cell: ({ row }: any) => (
    <Checkbox
     checked={row.getIsSelected()}
     onCheckedChange={(value) =>
      row.toggleSelected(!!value)
     }
    />
   ),
  },
  {
   accessorKey: "sponsorName",
   header: "Sponsor Name",
  },
  {
   accessorKey: "registrationQuota",
   header: "Registration Quota",
  },
  {
   accessorKey: "registrationUsed",
   header: "Used",
  },
  {
   accessorKey: "accomodationQuota",
   header: "Accomodation Quota",
  },
  {
   accessorKey: "accomodationUsed",
   header: "Used",
  },
  {
   accessorKey: "travelQuota",
   header: "Travel Quota",
  },
  {
   accessorKey: "travelUsed",
   header: "Used",
  },
 ];

 if (isLoading) {
  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-32" />
      </div>

      {/* Cards */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="border rounded-lg p-4 space-y-4"
          >
            <Skeleton className="h-5 w-32" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
            <Skeleton className="h-3 w-full" />
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="border rounded-lg p-4 space-y-3">
        <Skeleton className="h-5 w-40" />

        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="grid grid-cols-6 gap-4"
          >
            {Array.from({ length: 6 }).map((_, j) => (
              <Skeleton key={j} className="h-4 w-full" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

 return (
  <TooltipProvider>
   <div className="space-y-6">
    <div className="flex justify-between mb-4">
     {/* Title */}
    <h1 className="text-2xl font-semibold tracking-tight">
     Sponsor Summary
    </h1>
     <ExportCsvButton
      endpoint={`/api/event-admin/events/${eventId}/sponsors/summary`}
      getFileName={(res) =>
    `${res.data.eventName.replace(/[^a-zA-Z0-9]/g, "_")}_Sponsor_Summary`}
      transform={(res) => {
       const rows = res.data?.sponsorBreakdown || [];

       return rows.map((item: any) => ({
        "Sponsor Name": item.sponsorName,
        "Registration Quota": item.registrationQuota,
        "Registration Used": item.registrationUsed,
        "Registration Remaining": item.registrationRemaining,
        "Accomodation Quota": item.accomodationQuota,
        "Accomodation Used": item.accomodationUsed,
        "Accomodation Remaining": item.accomodationRemaining,
        "Travel Quota": item.travelQuota,
        "Travel Used": item.travelUsed,
        "Travel Remaining": item.travelRemaining,
       }));
      }}
     />
    </div>

    {/* Cards */}
    <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
     {/* Sponsors */}
     <Card>
      <CardHeader>
       <CardTitle>
        All Sponsors ({sponsors?.total ?? 0})
       </CardTitle>
      </CardHeader>
      <CardContent className="flex justify-between">
       <div className="text-center w-full">
        <p className="text-muted-foreground text-sm">
         Active Sponsor
        </p>
        <p className="text-xl font-bold text-green-600">
         {sponsors?.active ?? 0}
        </p>
       </div>

       <div className="text-center w-full">
        <p className="text-muted-foreground text-sm">
         Inactive Sponsor
        </p>
        <p className="text-xl font-bold text-red-500">
         {sponsors?.inactive ?? 0}
        </p>
       </div>
      </CardContent>
     </Card>

     {/* Registration */}
     <Card>
      <CardHeader>
       <CardTitle>
        All Registration Quota ({reg?.total ?? 0})
       </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
       <div className="flex justify-between text-sm">
        <span>Used</span>
        <span>{reg?.used ?? 0}</span>
       </div>
       <div className="flex justify-between text-sm">
        <span>Remaining</span>
        <span>{reg?.remaining ?? 0}</span>
       </div>

       <Tooltip>
        <TooltipTrigger asChild>
         <div>
          <Progress
           value={regPercent}
           className="bg-muted [&>div]:bg-emerald-500"
          />
         </div>
        </TooltipTrigger>
        <TooltipContent>
         {reg?.used ?? 0} / {reg?.total ?? 0}
        </TooltipContent>
       </Tooltip>
      </CardContent>
     </Card>

     {/* Accommodation */}
     <Card>
      <CardHeader>
       <CardTitle>
        All Accommodation Quota ({acc?.total ?? 0})
       </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
       <div className="flex justify-between text-sm">
        <span>Used</span>
        <span>{acc?.used ?? 0}</span>
       </div>
       <div className="flex justify-between text-sm">
        <span>Remaining</span>
        <span>{acc?.remaining ?? 0}</span>
       </div>

       <Tooltip>
        <TooltipTrigger asChild>
         <div>
          <Progress
           value={accPercent}
           className="bg-muted [&>div]:bg-emerald-500"
          />
         </div>
        </TooltipTrigger>
        <TooltipContent>
         {acc?.used ?? 0} / {acc?.total ?? 0}
        </TooltipContent>
       </Tooltip>
      </CardContent>
     </Card>

     {/* Travel */}
     <Card>
      <CardHeader>
       <CardTitle>
        All Travel Quota ({travel?.total ?? 0})
       </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
       <div className="flex justify-between text-sm">
        <span>Used</span>
        <span>{travel?.used ?? 0}</span>
       </div>
       <div className="flex justify-between text-sm">
        <span>Remaining</span>
        <span>{travel?.remaining ?? 0}</span>
       </div>

       <Tooltip>
        <TooltipTrigger asChild>
         <div>
          <Progress
           value={travelPercent}
           className="bg-muted [&>div]:bg-emerald-500"
          />
         </div>
        </TooltipTrigger>
        <TooltipContent>
         {travel?.used ?? 0} / {travel?.total ?? 0}
        </TooltipContent>
       </Tooltip>
      </CardContent>
     </Card>
    </div>

    {/* Table */}
    <DataTable columns={columns} data={sponsorBreakdown} />
   </div>
  </TooltipProvider>
 );
}
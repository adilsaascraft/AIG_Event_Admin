"use client";

import useSWR from "swr";
import { useMemo } from "react";
import { motion } from "framer-motion";

import { ExportCsvButton } from "@/components/common/ExportCsvButton";
import { DataTable } from "@/components/DataTable";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import { Progress } from "@/components/ui/progress";

import { Checkbox } from "@/components/ui/checkbox";

import { Skeleton } from "@/components/ui/skeleton";

import { fetchClient } from "@/lib/fetchClient";

// ========================================
// FETCHER
// ========================================

const fetcher = async (url: string) => {
  const res = await fetchClient(url);

  if (!res.ok) {
    throw new Error("Failed to fetch sponsor summary");
  }

  return res.json();
};

// ========================================
// TYPES
// ========================================

type SponsorBreakdown = {
  sponsorName: string;

  registrationQuota: number;
  registrationUsed: number;
  registrationRemaining: number;

  accomodationQuota: number;
  accomodationUsed: number;
  accomodationRemaining: number;

  travelQuota: number;
  travelUsed: number;
  travelRemaining: number;
};

export default function SponsorSummaryClient({
  eventId,
}: {
  eventId: string;
}) {
  // ========================================
  // API
  // ========================================

  const { data, isLoading, error } = useSWR(
    eventId
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/sponsors/summary`
      : null,
    fetcher
  );

  const summary = data?.data;

  // ========================================
  // SUMMARY
  // ========================================

  const sponsors = summary?.sponsors;

  const reg = summary?.registrationQuota;

  const acc = summary?.accomodationQuota;

  const travel = summary?.travelQuota;

  // ========================================
  // BREAKDOWN
  // ========================================

  const sponsorBreakdown: SponsorBreakdown[] =
    useMemo(
      () => summary?.sponsorBreakdown ?? [],
      [summary]
    );

  // ========================================
  // PERCENTAGES
  // ========================================

  const regUsage = reg?.total
    ? Math.round((reg.used / reg.total) * 100)
    : 0;

  const accUsage = acc?.total
    ? Math.round((acc.used / acc.total) * 100)
    : 0;

  const travelUsage = travel?.total
    ? Math.round((travel.used / travel.total) * 100)
    : 0;

  // ========================================
  // TOP SPONSOR
  // ========================================

  const topSponsor =
    sponsorBreakdown.length > 0
      ? sponsorBreakdown.reduce((prev, current) =>
          current.registrationUsed >
          prev.registrationUsed
            ? current
            : prev
        )
      : null;

  // ========================================
  // TABLE COLUMNS
  // ========================================

  const columns = [
    {
      id: "select",

      header: ({ table }: any) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) =>
            table.toggleAllPageRowsSelected(
              !!value
            )
          }
          aria-label="Select all"
        />
      ),

      cell: ({ row }: any) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) =>
            row.toggleSelected(!!value)
          }
          aria-label="Select row"
        />
      ),

      enableSorting: false,
      enableHiding: false,
    },

    {
      header: "#",

      cell: ({ row }: any) => (
        <div className="font-semibold text-muted-foreground">
          {row.index + 1}
        </div>
      ),
    },

    {
      accessorKey: "sponsorName",

      header: "Sponsor",

      cell: ({ row }: any) => (
        <div className="font-semibold whitespace-nowrap">
          {row.original.sponsorName}
        </div>
      ),
    },

    {
      accessorKey: "registrationUsed",

      header: "Registration",

      cell: ({ row }: any) => {
        const used =
          row.original.registrationUsed;

        const total =
          row.original.registrationQuota;

        const percent = total
          ? Math.round((used / total) * 100)
          : 0;

        return (
          <div className="space-y-2 min-w-[160px]">
            <div className="flex justify-between text-xs">
              <span>
                {used} / {total}
              </span>

              <span className="font-medium">
                {percent}%
              </span>
            </div>

            <Progress
              value={percent}
              className="h-2"
            />
          </div>
        );
      },
    },

    {
      accessorKey: "accomodationUsed",

      header: "Accommodation",

      cell: ({ row }: any) => {
        const used =
          row.original.accomodationUsed;

        const total =
          row.original.accomodationQuota;

        const percent = total
          ? Math.round((used / total) * 100)
          : 0;

        return (
          <div className="space-y-2 min-w-[160px]">
            <div className="flex justify-between text-xs">
              <span>
                {used} / {total}
              </span>

              <span className="font-medium">
                {percent}%
              </span>
            </div>

            <Progress
              value={percent}
              className="h-2"
            />
          </div>
        );
      },
    },

    {
      accessorKey: "travelUsed",

      header: "Travel",

      cell: ({ row }: any) => {
        const used =
          row.original.travelUsed;

        const total =
          row.original.travelQuota;

        const percent = total
          ? Math.round((used / total) * 100)
          : 0;

        return (
          <div className="space-y-2 min-w-[160px]">
            <div className="flex justify-between text-xs">
              <span>
                {used} / {total}
              </span>

              <span className="font-medium">
                {percent}%
              </span>
            </div>

            <Progress
              value={percent}
              className="h-2"
            />
          </div>
        );
      },
    },
  ];

  // ========================================
  // LOADING
  // ========================================

  if (isLoading) {
    return (
      <div className="space-y-6 p-4">
        <Skeleton className="h-10 w-72 rounded-xl" />

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton
              key={i}
              className="h-44 rounded-2xl"
            />
          ))}
        </div>

        <Skeleton className="h-[400px] rounded-2xl" />
      </div>
    );
  }

  // ========================================
  // ERROR
  // ========================================

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="p-10 text-center">
          <h2 className="text-xl font-semibold text-red-600">
            Failed to load sponsor summary
          </h2>

          <p className="text-sm text-muted-foreground mt-2">
            Please try again later.
          </p>
        </CardContent>
      </Card>
    );
  }

  // ========================================
  // EMPTY
  // ========================================

  if (!sponsorBreakdown.length) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <h2 className="text-2xl font-semibold">
            No Sponsors Found
          </h2>

          <p className="text-muted-foreground mt-2">
            Sponsor data will appear here once
            added.
          </p>
        </CardContent>
      </Card>
    );
  }

  // ========================================
  // UI
  // ========================================

  return (
    <div className="space-y-8">
      {/* ========================================
          HEADER
      ======================================== */}

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Sponsor Summary
            </h1>
          </div>

          <ExportCsvButton
            endpoint={`/api/event-admin/events/${eventId}/sponsors/summary`}
            getFileName={(res) =>
              `${res.data.eventName.replace(
                /[^a-zA-Z0-9]/g,
                "_"
              )}_Sponsor_Summary`
            }
            transform={(res) => {
              const rows =
                res.data?.sponsorBreakdown ||
                [];

              return rows.map(
                (item: SponsorBreakdown) => ({
                  "Sponsor Name":
                    item.sponsorName,

                  "Registration Quota":
                    item.registrationQuota,

                  "Registration Used":
                    item.registrationUsed,

                  "Registration Remaining":
                    item.registrationRemaining,

                  "Accommodation Quota":
                    item.accomodationQuota,

                  "Accommodation Used":
                    item.accomodationUsed,

                  "Accommodation Remaining":
                    item.accomodationRemaining,

                  "Travel Quota":
                    item.travelQuota,

                  "Travel Used":
                    item.travelUsed,

                  "Travel Remaining":
                    item.travelRemaining,
                })
              );
            }}
          />
        </div>
      </motion.div>

      {/* ========================================
          KPI CARDS
      ======================================== */}

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5"
      >
        {/* Sponsors */}

        <Card className="bg-gradient-to-br from-orange-50 to-red-100 border border-orange-200 shadow-sm hover:shadow-md transition-all duration-300">
          <CardContent className="p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Total Sponsors
                </p>

                <h2 className="text-4xl font-bold text-orange-950 mt-1">
                  {sponsors?.total ?? 0}
                </h2>
              </div>

              <div className="bg-white/70 backdrop-blur-sm rounded-xl px-3 py-1 text-sm font-medium text-orange-900">
                Active
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Active
                </span>

                <span className="font-semibold text-orange-950">
                  {sponsors?.active ?? 0}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Inactive
                </span>

                <span className="font-semibold text-orange-950">
                  {sponsors?.inactive ?? 0}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Registration */}

        <Card className="bg-gradient-to-br from-sky-50 to-blue-100 border border-sky-200 shadow-sm hover:shadow-md transition-all duration-300">
          <CardContent className="p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Registration Quota
                </p>

                <h2 className="text-4xl font-bold text-sky-950 mt-1">
                  {reg?.total ?? 0}
                </h2>
              </div>

              <div className="bg-white/70 backdrop-blur-sm rounded-xl px-3 py-1 text-sm font-medium text-sky-900">
                {regUsage}%
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Used
                </span>

                <span className="font-semibold text-sky-950">
                  {reg?.used ?? 0}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Remaining
                </span>

                <span className="font-semibold text-sky-950">
                  {reg?.remaining ?? 0}
                </span>
              </div>

              <Progress
                value={regUsage}
                className="h-2 bg-black/10 [&>div]:bg-black/100"
              />
            </div>
          </CardContent>
        </Card>

        {/* Accommodation */}

        <Card className="bg-gradient-to-br from-violet-50 to-fuchsia-100 border border-violet-200 shadow-sm hover:shadow-md transition-all duration-300">
          <CardContent className="p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Accommodation Quota
                </p>

                <h2 className="text-4xl font-bold text-violet-950 mt-1">
                  {acc?.total ?? 0}
                </h2>
              </div>

              <div className="bg-white/70 backdrop-blur-sm rounded-xl px-3 py-1 text-sm font-medium text-violet-900">
                {accUsage}%
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Used
                </span>

                <span className="font-semibold text-violet-950">
                  {acc?.used ?? 0}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Remaining
                </span>

                <span className="font-semibold text-violet-950">
                  {acc?.remaining ?? 0}
                </span>
              </div>

              <Progress
                value={accUsage}
                className="h-2 bg-black/10 [&>div]:bg-black/100"
              />
            </div>
          </CardContent>
        </Card>

        {/* Travel */}

        <Card className="bg-gradient-to-br from-emerald-50 to-green-100 border border-emerald-200 shadow-sm hover:shadow-md transition-all duration-300">
          <CardContent className="p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Travel Quota
                </p>

                <h2 className="text-4xl font-bold text-emerald-950 mt-1">
                  {travel?.total ?? 0}
                </h2>
              </div>

              <div className="bg-white/70 backdrop-blur-sm rounded-xl px-3 py-1 text-sm font-medium text-emerald-900">
                {travelUsage}%
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Used
                </span>

                <span className="font-semibold text-emerald-950">
                  {travel?.used ?? 0}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Remaining
                </span>

                <span className="font-semibold text-emerald-950">
                  {travel?.remaining ?? 0}
                </span>
              </div>

              <Progress
                value={travelUsage}
                className="h-2 bg-black/10 [&>div]:bg-black/100"
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ========================================
          INSIGHTS
      ======================================== */}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-5"
      >
        <Card className="shadow-sm">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">
              Highest Registration Usage
            </p>

            <h3 className="text-2xl font-bold mt-2">
              {topSponsor?.sponsorName ||
                "-"}
            </h3>

            <p className="text-sm text-muted-foreground mt-1">
              {topSponsor?.registrationUsed ||
                0}{" "}
              /{" "}
              {topSponsor?.registrationQuota ||
                0}{" "}
              registrations used
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">
              Remaining Registration Capacity
            </p>

            <h3 className="text-2xl font-bold mt-2">
              {reg?.remaining ?? 0}
            </h3>

            <p className="text-sm text-muted-foreground mt-1">
              Registration slots available
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">
              Accommodation Utilization
            </p>

            <h3 className="text-2xl font-bold mt-2">
              {accUsage}%
            </h3>

            <p className="text-sm text-muted-foreground mt-1">
              Overall accommodation usage
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* ========================================
          TABLE
      ======================================== */}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <DataTable
          columns={columns}
          data={sponsorBreakdown}
        />
      </motion.div>
    </div>
  );
}
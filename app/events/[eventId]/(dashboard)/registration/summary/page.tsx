"use client";

import { useMemo, useState, useEffect } from "react";
import useSWR from "swr";
import { useParams } from "next/navigation";
import { fetcher } from "@/lib/fetcher";
import { DataTable } from "@/components/DataTable";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "@/components/ui/select";
import ConferenceSummaryCard from "@/components/card/ConferenceSummaryCard";
import WorkshopSummaryCard from "@/components/card/WorkshopSummaryCard";
import BanquetSummaryCard from "@/components/card/BanquetSummaryCard";
import AccompanyingSummaryCard from "@/components/card/AccompanyingSummaryCard";

// ✅ Helper for sortable headers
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
  },

  {
    accessorKey: "regNum",
    header: sortableHeader("Registration No."),
    cell: ({ row }) => <span className="font-semibold">{row.original.regNum}</span>,
  },

  { accessorKey: "name", header: sortableHeader("Full Name") },
  { accessorKey: "gender", header: sortableHeader("Gender") },

  {
    accessorKey: "registrationSlabId.slabName",
    header: "Category",
    cell: ({ row }) => <span>{row.original.registrationSlabId?.slabName || "Other"}</span>,
  },

  {
    accessorKey: "email",
    header: "Contact Details",
    cell: ({ row }) => (
      <div>
        <div className="font-medium">{row.original.email}</div>
        <div className="text-sm text-gray-500">{row.original.mobile}</div>
      </div>
    ),
  },

  { accessorKey: "address", header: "Address" },
  { accessorKey: "city", header: "City" },
  { accessorKey: "state", header: "State" },
  { accessorKey: "country", header: "Country" },

  {
    accessorKey: "registrationSlabId.amount",
    header: "Amount Paid",
    cell: ({ row }) => {
      const amt = row.original.registrationSlabId?.amount || 0;
      return (
        <span className={amt > 0 ? "text-green-700 font-semibold" : "text-blue-700"}>
          ₹ {amt}
        </span>
      );
    },
  },
];

export default function RegistrationSummaryPage() {
  // ✅ FIXED: Get eventId from URL
  const { eventId } = useParams();

  // Fetch data using correct eventId
  const { data } = useSWR(
    eventId
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/registrations`
      : null,
    fetcher
  );

  const registrations = useMemo(() => data?.data ?? [], [data]);

  // Default: today's month
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // When API loads → auto-set month/year
  useEffect(() => {
    if (registrations.length > 0) {
      const firstDate = new Date(registrations[0].createdAt);
      setSelectedMonth(firstDate.getMonth());
      setSelectedYear(firstDate.getFullYear());
    }
  }, [registrations]);

  // Filter entries
  const filteredRegistrations = useMemo(() => {
    return registrations.filter((reg: any) => {
      const created = new Date(reg.createdAt);
      return (
        created.getMonth() === selectedMonth &&
        created.getFullYear() === selectedYear
      );
    });
  }, [registrations, selectedMonth, selectedYear]);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold mb-3">Summary</h1>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
        <ConferenceSummaryCard />
        <WorkshopSummaryCard />
        <BanquetSummaryCard />
        <AccompanyingSummaryCard />
      </div>

      {/* MONTH FILTER */}
      <div className="flex items-center gap-3 mt-6 mb-3">
  <label className="font-medium">Filter by Month:</label>

  {/* Month Select (Shadcn) */}
  <Select
    value={String(selectedMonth)}
    onValueChange={(value) => setSelectedMonth(Number(value))}
  >
    <SelectTrigger className="w-[140px]">
      <SelectValue placeholder="Select Month" />
    </SelectTrigger>
    <SelectContent>
      {Array.from({ length: 12 }).map((_, i) => (
        <SelectItem key={i} value={String(i)}>
          {new Date(2025, i, 1).toLocaleString("en-US", { month: "long" })}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>

  {/* Year Select (Shadcn) */}
  <Select
    value={String(selectedYear)}
    onValueChange={(value) => setSelectedYear(Number(value))}
  >
    <SelectTrigger className="w-[120px]">
      <SelectValue placeholder="Select Year" />
    </SelectTrigger>
    <SelectContent>
      {[2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035, 2036, 2037, 2038, 2039, 2040].map((yr) => (
        <SelectItem key={yr} value={String(yr)}>
          {yr}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>


      <h2 className="text-xl font-semibold my-3">
        Registrations for{" "}
        {new Date(selectedYear, selectedMonth).toLocaleString("en-US", {
          month: "long",
          year: "numeric",
        })}
      </h2>

      {/* Table */}
      <DataTable data={filteredRegistrations} columns={columns} />
    </div>
  );
}

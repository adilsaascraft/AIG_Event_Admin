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
import HighlightText from "@/components/HighlightText";
import clsx from "clsx";
import { getCategoryColor } from "@/utils/categoryColors";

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
        id: 'attendee',
        header: sortableHeader('Attendee Name'),
        cell: ({ row, table }) => {
          const { prefix, name, regNum } = row.original
  
          const search = table.getState().globalFilter || ''
  
          return (
            <div className="flex flex-col">
              {/* Prefix + Name */}
              <span className="font-medium">
                <HighlightText text={`${prefix} ${name}`} search={search} />
              </span>
  
              {/* Registration Number */}
              <span className="text-xs text-muted-foreground">
                <HighlightText text={regNum} search={search} />
              </span>
            </div>
          )
        },
      },
      {
        accessorKey: 'email',
        header: 'Contact Details',
        cell: ({ row, table }) => {
          const search = table.getState().globalFilter || ''
  
          return (
            <div>
              <div className="font-medium text-gray-900">
                <HighlightText text={row.original.email} search={search} />
              </div>
  
              <div className="text-sm text-gray-500">
                <HighlightText text={row.original.mobile} search={search} />
              </div>
            </div>
          )
        },
      },
      { accessorKey: 'gender', header: sortableHeader('Gender') },
      {
        accessorKey: 'registrationSlabId.slabName',
        header: 'Slab Category',
        cell: ({ row }) => (
          <span>{row.original.registrationSlabId?.slabName || 'N/A'}</span>
        ),
      },
      {
        accessorKey: 'cardProfileId.CardProfileName',
        header: 'Badge Category',
        cell: ({ row }) => {
          const categoryId = row.original.cardProfileId?._id || '';
          const categoryName =
            row.original.cardProfileId?.CardProfileName || 'N/A';
      
          return (
            <span
              style={{
                backgroundColor: getCategoryColor(categoryId),
                color: '#fff',
                padding: '5px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 600,
                display: 'inline-block',
              }}
            >
              {categoryName}
            </span>
          );
        },
      },
      {
        accessorKey: 'registrationType',
        header: 'Registration Mode',
        cell: ({ row }) => {
          const type = row.original.registrationType
  
          const bgColor =
            type === 'Sponsor Registration'
              ? 'bg-purple-100 text-purple-800'
              : type === 'Online Registration'
                ? 'bg-green-100 text-green-800'
                : type === 'Offline Registration'
                  ? 'bg-orange-100 text-orange-800'
                  : 'bg-gray-100 text-gray-800'
  
          return (
            <span
              className={`px-2 py-1 rounded-md text-xs font-medium ${bgColor}`}
            >
              {type || 'N/A'}
            </span>
          )
        },
      },
      {
        id: 'registrationBy',
        header: 'Registration By',
        cell: ({ row }) => {
          const r = row.original
  
          const value = r.sponsorId?.sponsorName || r.eventAdminId?.name || 'Self'
  
          return (
            <span
              className={clsx(
                'px-2 py-1 rounded-md text-xs font-medium',
                r.sponsorId
                  ? 'bg-purple-100 text-purple-800'
                  : r.eventAdminId
                    ? 'bg-orange-100 text-orange-800'
                    : 'bg-green-100 text-green-800',
              )}
            >
              {value}
            </span>
          )
        },
      },
  
      { accessorKey: 'address', header: 'Address' },
      {
        accessorKey: 'city',
        header: 'City',
        cell: ({ row, table }) => (
          <HighlightText
            text={row.original.city}
            search={table.getState().globalFilter || ''}
          />
        ),
      },
      {
        accessorKey: 'state',
        header: 'State',
        cell: ({ row, table }) => (
          <HighlightText
            text={row.original.state}
            search={table.getState().globalFilter || ''}
          />
        ),
      },
      { accessorKey: 'country', header: 'Country' },
      {
        accessorKey: 'registrationSlabId.amount',
        header: 'Amount Paid',
        cell: ({ row }) => (
          <span
            className={`font-semibold ${
              row.original.registrationSlabId?.amount > 0
                ? 'text-green-800'
                : 'text-blue-700'
            }`}
          >
            {row.original.registrationSlabId?.amount || 0}
          </span>
        ),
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

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
        <ConferenceSummaryCard />
        <WorkshopSummaryCard />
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
        Conference Registrations for{" "}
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

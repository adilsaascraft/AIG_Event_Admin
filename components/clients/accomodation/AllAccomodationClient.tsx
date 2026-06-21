"use client";

import { useMemo } from "react";
import useSWR from "swr";
import { Checkbox } from "@/components/ui/checkbox";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "../../EntitySkeleton";
import { formatExcelDate, formatExcelDateOnly, formatExcelTimeOnly, getIndianFormattedDate } from "@/lib/formatIndianDate";
import { ExportCsvButton } from "@/components/common/ExportCsvButton";

export default function AllAccomodationClient({
  eventId,
}: {
  eventId: string;
}) {

  // --------------------------
  // GET DATA
  // --------------------------
  const { data, isLoading} = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/accomodation`,
    fetcher
  );

 const accData = useMemo(() => {
  return data?.data ?? [];
}, [data]);


  // --------------------------
  // COLUMNS
  // --------------------------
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

    // Delegate
    {
  header: "Attendee Name",
  cell: ({ row }) => {
    const primary = row.original.eventRegistrationId;
    const secondary = row.original.otherEventRegistrationId;

    return (
      <div className="space-y-2">
        {/* Primary Attendee */}
        <div>
          <div className="font-medium">
            {primary?.name}
          </div>

          <div className="text-xs text-gray-500">
            {primary?.regNum}
          </div>
        </div>

        {/* Secondary Attendee */}
        {row.original.roomType === "Twin Sharing" &&
          secondary && (
            <div className="border-t pt-2">
              <div className="font-medium text-sky-700">
                {secondary?.name}
              </div>

              <div className="text-xs text-gray-500">
                {secondary?.regNum}
              </div>

              <span className="inline-block mt-1 text-[10px] bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full">
                Secondary Attendee
              </span>
            </div>
          )}
      </div>
    );
  },
},

    // Secondary Attendee if Available 

    {
      header: "Contact Details",
      cell: ({ row }) => {
        const reg = row.original.eventRegistrationId;
        return (
          <div>
            <div className="font-medium">{reg?.email}</div>
            <div className="text-xs text-gray-500">{reg?.mobile}</div>
          </div>
        );
      },
    },

    // Hotel
    {
      header: "Hotel Name",
      cell: ({ row }) => row.original.hotelId?.hotelName,
    },

    // Room Type
    {
      header: "Room Type",
      accessorKey: "roomType",
    },

    // Guest
    {
      header: "Guest Name",
      cell: ({ row }) => row.original.guestName || "Not Available",
    },

    // Checkin
    {
      header: "Check-in",
      cell: ({ row }) =>
        getIndianFormattedDate(new Date(row.original.checkinDateTime)),
    },

    // Checkout
    {
      header: "Check-out",
      cell: ({ row }) =>
        getIndianFormattedDate(new Date(row.original.checkoutDateTime)),
    },
  ];

  if (isLoading) return <EntitySkeleton title="Accommodation" />;

  return (
    <div>
      {/* Header */}
     <div className="flex justify-between items-center mb-4">
  <h1 className="text-2xl font-bold">All Accommodation</h1>

  <div className="flex gap-2">
    {/* ✅ CSV EXPORT */}
    <ExportCsvButton
      endpoint={`/api/event-admin/events/${eventId}/accomodation`}
      fileName="Accommodation_List"
      transform={(res) => {
        const rows = res.data || [];

        return rows.map((r: any) => {
          const primary = r.eventRegistrationId || {};
          const secondary = r.otherEventRegistrationId || {};
          const hotel = r.hotelId || {};

          return {
            // ✅ Primary Attendee
            PrimaryRegNo: primary.regNum,
            PrimaryName: `${primary.prefix || ""} ${primary.name || ""}`.trim(),
            PrimaryEmail: primary.email,
            PrimaryMobile: primary.mobile,

            // ✅ Secondary Attendee
            SecondaryRegNo: secondary.regNum || "",
            SecondaryName: secondary.name
              ? `${secondary.prefix || ""} ${secondary.name || ""}`.trim()
              : "",
            SecondaryEmail: secondary.email || "",
            SecondaryMobile: secondary.mobile || "",

            // ✅ Hotel
            HotelName: hotel.hotelName || "",
            StandardCheckinTime: hotel.checkinTime || "",
            StandardCheckoutTime: hotel.checkoutTime || "",

            // ✅ Room
            RoomType: r.roomType,
            GuestName: r.guestName || "",
            UsedQuota: r.usedQuota,

            
            // ✅ Stay
            CheckinDate: formatExcelDateOnly(r.checkinDateTime),
            CheckinTime: formatExcelTimeOnly(r.checkinDateTime),

            CheckoutDate: formatExcelDateOnly(r.checkoutDateTime),
            CheckoutTime: formatExcelTimeOnly(r.checkoutDateTime),

            // ✅ Accommodation Days
            AccommodationDays: (r.accomodationDays || [])
              .map((d: any) => d.date)
              .join(", "),

            // ✅ Meta
            CreatedAt: formatExcelDate(r.createdAt),
          };
        });
      }}
    />
  </div>
</div>

      {/* Table */}
      <DataTable data={accData} columns={columns} />
    </div>
  );
}
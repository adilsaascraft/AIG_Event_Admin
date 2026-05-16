"use client";

import { ExportCsvButton } from "@/components/common/ExportCsvButton";
import { useState, useMemo } from "react";
import useSWR from "swr";

import { Button } from "@/components/ui/button";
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

import { DataTable } from "@/components/DataTable";

import { ColumnDef } from "@tanstack/react-table";

import {
 ArrowUpDown,
 ArrowUp,
 ArrowDown,
 Mail,
 Loader2,
 BellRing,
} from "lucide-react";

import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";

type UserType = {
  _id: string;
  visitorId?: string;

  prefix?: string;
  name?: string;
  email?: string;
  mobile?: string;

  designation?: string;
  affiliation?: string;

  country?: string;
  city?: string;
  state?: string;

  createdAt?: string;
  updatedAt?: string;
};

export default function SignupUserClient({
 eventId,
}: {
 eventId: string;
}) {
 const [sendingUserId, setSendingUserId] = useState<string | null>(null);
 const [bulkLoading, setBulkLoading] = useState(false);

 const { data, error, isLoading } = useSWR(
  `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/visitors`,
  fetcher
 );

 const users = useMemo(() => {
  return (data?.data || []).map((item: any) => ({
   _id: item.userId?._id,
   visitorId: item._id,

   prefix: item.userId?.prefix,
   name: item.userId?.name,
   email: item.userId?.email,
   mobile: item.userId?.mobile,
   designation: item.userId?.designation,
   affiliation: item.userId?.affiliation,
   country: item.userId?.country,
   city: item.userId?.city,
   state: item.userId?.state,

   createdAt: item.createdAt,
   updatedAt: item.updatedAt,
  }));
 }, [data]);


 // ===============================
 // SINGLE REMINDER
 // ===============================
 const handleSingleReminder = async (userId: string) => {
  try {
   setSendingUserId(userId);

   const token = localStorage.getItem("token");

   const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/send-reminder`,
    {
     method: "POST",
     headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
     },
     body: JSON.stringify({
      userId,
     }),
    }
   );

   const result = await response.json();

   if (!response.ok) {
    throw new Error(result?.message || "Failed to send reminder");
   }

   toast.success("Reminder email sent successfully");
  } catch (error: any) {
   toast.error(error.message || "Something went wrong");
  } finally {
   setSendingUserId(null);
  }
 };

 // ===============================
 // BULK REMINDER
 // ===============================
 const handleBulkReminder = async (selectedUsers: UserType[]) => {
  try {
   setBulkLoading(true);

   const token = localStorage.getItem("token");

   const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/send-reminders`,
    {
     method: "POST",
     headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
     },
    }
   );

   const result = await response.json();

   if (!response.ok) {
    throw new Error(result?.message || "Failed to send reminders");
   }

   toast.success(
    `Reminder emails sent successfully to ${selectedUsers.length} users`
   );
  } catch (error: any) {
   toast.error(error.message || "Something went wrong");
  } finally {
   setBulkLoading(false);
  }
 };

 // ===============================
 // TABLE COLUMNS
 // ===============================
 const columns: ColumnDef<UserType>[] = [
  {
   id: "select",
   header: ({ table }) => (
    <Checkbox
     checked={table.getIsAllPageRowsSelected()}
     onCheckedChange={(value) =>
      table.toggleAllPageRowsSelected(!!value)
     }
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
   accessorKey: "fullName",
   header: sortableHeader("Full Name"),
   cell: ({ row }) => {
    const prefix = row.original.prefix || "";
    const name = row.original.name || "";

    return `${prefix} ${name}`.trim();
   },
   sortingFn: (rowA, rowB) => {
    const a =
     `${rowA.original.prefix || ""} ${rowA.original.name || ""}`.trim();

    const b =
     `${rowB.original.prefix || ""} ${rowB.original.name || ""}`.trim();

    return a.localeCompare(b);
   },
  },

  {
   accessorKey: "affiliation",
   header: sortableHeader("Affiliation"),
  },

  {
   accessorKey: "email",
   header: sortableHeader("Email"),
  },

  {
   accessorKey: "mobile",
   header: sortableHeader("Mobile"),
  },

  {
   accessorKey: "country",
   header: sortableHeader("Country"),
  },

  {
   accessorKey: "createdBy",
   header: sortableHeader("Created By"),
  },

  // ===============================
  // ACTIONS
  // ===============================
  {
   id: "actions",
   header: "Actions",
   cell: ({ row }) => {
    const user = row.original;

    const isSending = sendingUserId === user._id;

    return (
     <AlertDialog>
      <AlertDialogTrigger asChild>
       <Button
        size="sm"
        disabled={isSending}
        className="bg-sky-600 hover:bg-sky-700 text-white"
       >
        {isSending ? (
         <>
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          Sending...
         </>
        ) : (
         <>
          <Mail className="h-4 w-4 mr-2" />
          Reminder
         </>
        )}
       </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
       <AlertDialogHeader>
        <AlertDialogTitle>
         Send Reminder Email?
        </AlertDialogTitle>

        <AlertDialogDescription>
         This will send a reminder email to{" "}
         <span className="font-medium text-foreground">
          {user.email}
         </span>
         .
        </AlertDialogDescription>
       </AlertDialogHeader>

       <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>

        <AlertDialogAction
         onClick={() => handleSingleReminder(user._id)}
         className="bg-sky-600 hover:bg-sky-700"
        >
         Send Reminder
        </AlertDialogAction>
       </AlertDialogFooter>
      </AlertDialogContent>
     </AlertDialog>
    );
   },
  },
 ];

 // ===============================
 // LOADING
 // ===============================
 if (isLoading) {
  return <EntitySkeleton title="Visitors" />;
 }

 // ===============================
 // ERROR
 // ===============================
 if (error) {
  return (
   <div className="text-red-600">
    Failed to load visitors data.
   </div>
  );
 }

 return (
  <div className="bg-background text-foreground">
   {/* =============================== */}
   {/* HEADER */}
   {/* =============================== */}
   <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
    <div>
     <h1 className="text-2xl font-bold tracking-tight">
      Event Visitors
     </h1>

     <p className="text-muted-foreground mt-1">
      Users who have not registered for this event
     </p>
    </div>

    <div className="flex flex-wrap gap-2">
     {/* CSV EXPORT */}
     <ExportCsvButton
      endpoint={`/api/event-admin/events/${eventId}/visitors`}
      fileName="Event_Visitors"
      transform={(res) =>
       res.data.map((item: any) => {
        const user = item.userId || {};

        return {
         Name: `${user.prefix || ""} ${user.name || ""}`.trim(),
         Email: user.email,
         Mobile: user.mobile,
         Designation: user.designation,
         Affiliation: user.affiliation,
         Country: user.country,
         City: user.city,
         State: user.state,
         CreatedAt: item.createdAt
          ? new Date(item.createdAt).toLocaleString()
          : "",
        };
       })
      }
     />

     {/* BULK REMINDER */}
     <AlertDialog>
      <AlertDialogTrigger asChild>
       <Button
        disabled={bulkLoading || users.length === 0}
        className="bg-sky-600 hover:bg-sky-700 text-white"
       >
        {bulkLoading ? (
         <>
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          Sending...
         </>
        ) : (
         <>
          <BellRing className="h-4 w-4 mr-2" />
          Bulk Reminder
         </>
        )}
       </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
       <AlertDialogHeader>
        <AlertDialogTitle>
         Send Bulk Reminder Emails?
        </AlertDialogTitle>

        <AlertDialogDescription>
         This will send reminder emails to all visitors
         who have not registered yet.
        </AlertDialogDescription>
       </AlertDialogHeader>

       <AlertDialogFooter>
        <AlertDialogCancel>
         Cancel
        </AlertDialogCancel>

        <AlertDialogAction
         onClick={() => handleBulkReminder(users)}
         className="bg-sky-600 hover:bg-sky-700"
        >
         Send All Reminders
        </AlertDialogAction>
       </AlertDialogFooter>
      </AlertDialogContent>
     </AlertDialog>
    </div>
   </div>

   {/* STATS CARD */}
   <div className="mb-5 rounded-2xl border bg-gradient-to-br from-sky-50 to-sky-100 dark:from-sky-950/20 dark:to-sky-900/10 p-5">
    <div className="flex items-center justify-between">
     <div>
      <p className="text-sm text-muted-foreground">
       Total Pending Visitors
      </p>

      <h2 className="text-3xl font-bold mt-1 text-sky-700 dark:text-sky-400">
       {data?.total ?? users.length}
      </h2>
     </div>

     <div className="h-14 w-14 rounded-2xl bg-sky-600/10 flex items-center justify-center">
      <Mail className="h-7 w-7 text-sky-700 dark:text-sky-400" />
     </div>
    </div>
   </div>

   {/* TABLE */}
   <DataTable data={users} columns={columns} />
  </div>
 );
}

// ========================================
// SORTABLE HEADER
// ========================================
function sortableHeader(label: string) {
 const HeaderComponent = ({ column }: any) => {
  const sorted = column.getIsSorted();

  return (
   <Button
    variant="ghost"
    onClick={() =>
     column.toggleSorting(sorted === "asc")
    }
   >
    {label}

    {sorted === "asc" && (
     <ArrowUp className="h-4 w-4 ml-2" />
    )}

    {sorted === "desc" && (
     <ArrowDown className="h-4 w-4 ml-2" />
    )}

    {!sorted && (
     <ArrowUpDown className="h-4 w-4 ml-2" />
    )}
   </Button>
  );
 };

 HeaderComponent.displayName = `SortableHeader(${label})`;

 return HeaderComponent;
}
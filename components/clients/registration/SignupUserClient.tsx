"use client";

import { ExportCsvButton } from "@/components/common/ExportCsvButton";
import { useState, useMemo } from "react";
import useSWR, { mutate } from "swr";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Sparkles } from "lucide-react";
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
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { departments } from "@/data/departmentsData";
import HighlightText from "@/components/HighlightText";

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
  reminderEmailSent?: boolean;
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

  const VISITORS_API = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/visitors`;

  const { data, error, isLoading } = useSWR(
    VISITORS_API,
    fetcher
  );
  console.log(data)

  const users = useMemo(() => {
    return [...(data?.data || [])]
      .sort(
        (a: any, b: any) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .map((item: any) => ({
        _id: item.userId?._id,
        visitorId: item._id,

        prefix: item.userId?.prefix,
        name: item.userId?.name,
        email: item.userId?.email,
        mobile: item.userId?.mobile,

        designation: item.userId?.designation,
        affiliation: item.userId?.affiliation,
        department: item.userId?.department,

        country: item.userId?.country,
        city: item.userId?.city,
        state: item.userId?.state,

        reminderEmailSent: item.reminderEmailSent,

        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      }))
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
      await mutate(
        VISITORS_API,
        (currentData: any) => {
          if (!currentData?.data) return currentData;

          return {
            ...currentData,
            data: currentData.data.map((item: any) => {
              if (item.userId?._id === userId) {
                return {
                  ...item,
                  reminderEmailSent: true,
                };
              }

              return item;
            }),
          };
        },
        false
      );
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
         id: 'attendee',
         header: sortableHeader('Full Name'),
         cell: ({ row, table }) => {
           const { prefix, name} = row.original
   
           const search = table.getState().globalFilter || ''
   
           return (
             <div className="flex flex-col">
               {/* Prefix + Name */}
               <span className="font-medium">
                 <HighlightText text={`${prefix} ${name}`} search={search} />
               </span>
             </div>
           )
         },
       },
    {
      id: "contactDetails",

      header: sortableHeader("Contact Details"),

      cell: ({ row }) => {
        const { email, mobile } = row.original

        return (
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-900">
              {email || "-"}
            </span>

            <span className="text-xs text-gray-500">
              {mobile || "-"}
            </span>
          </div>
        )
      },
    },

    {
      accessorKey: "affiliation",
      header: sortableHeader("Affiliation"),
    },
    {
      accessorKey: "designation",
      header: sortableHeader("Designation"),
    },
    {
      accessorKey: "department",
      header: sortableHeader("Department"),
    },

    {
      accessorKey: "country",
      header: sortableHeader("Country"),
    },

    {
      accessorKey: "createdAt",
      header: "Visited At",
      cell: ({ row }) => {
        const value = row.original.createdAt;
        return value
          ? getIndianFormattedDate(new Date(value))
          : "Invalid Date";
      },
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
          <div className="flex items-center gap-2">
            {/* MAIN REMINDER */}

            <AnimatePresence>
              {bulkLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-md flex items-center justify-center"
                >
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 120,
                    }}
                    className="relative w-[420px] rounded-3xl border border-white/10 bg-white/10 backdrop-blur-2xl shadow-2xl p-10 text-center overflow-hidden"
                  >
                    {/* Animated Glow */}
                    <motion.div
                      animate={{
                        rotate: 360,
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 8,
                        ease: "linear",
                      }}
                      className="absolute inset-0 opacity-20"
                    >
                      <div className="absolute top-0 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-sky-400 blur-3xl" />
                    </motion.div>

                    {/* Loader */}
                    <div className="relative z-10 flex flex-col items-center">
                      <motion.div
                        animate={{
                          rotate: 360,
                        }}
                        transition={{
                          repeat: Infinity,
                          duration: 2,
                          ease: "linear",
                        }}
                        className="mb-6"
                      >
                        <div className="relative">
                          <div className="h-20 w-20 rounded-full border-4 border-sky-200/20" />

                          <div className="absolute inset-0 h-20 w-20 rounded-full border-4 border-transparent border-t-sky-400 border-r-sky-500" />
                        </div>
                      </motion.div>

                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="h-5 w-5 text-sky-400" />

                        <h2 className="text-2xl font-bold text-white">
                          Sending Bulk Reminders
                        </h2>
                      </div>

                      <p className="text-slate-300 text-sm leading-relaxed max-w-sm">
                        Please wait while reminder emails are being sent to all pending visitors.
                        This may take a few minutes for large audiences.
                      </p>

                      {/* Progress Bar */}
                      <div className="w-full mt-8">
                        <div className="h-2 overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            initial={{ x: "-100%" }}
                            animate={{ x: "100%" }}
                            transition={{
                              repeat: Infinity,
                              duration: 1.5,
                              ease: "easeInOut",
                            }}
                            className="h-full w-1/2 bg-gradient-to-r from-sky-400 to-sky-600"
                          />
                        </div>
                      </div>

                      <p className="mt-4 text-xs text-slate-400">
                        Processing emails securely...
                      </p>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="sm"
                  disabled={isSending || user.reminderEmailSent}
                  className="bg-sky-800 hover:bg-sky-900 text-white"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4 mr-2" />

                      {user.reminderEmailSent
                        ? "Reminder Sent"
                        : "Reminder"}
                    </>
                  )}
                </Button>
              </AlertDialogTrigger>

              {!user.reminderEmailSent && (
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
                    <AlertDialogCancel>
                      Cancel
                    </AlertDialogCancel>

                    <AlertDialogAction
                      onClick={() =>
                        handleSingleReminder(user._id)
                      }
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Send Reminder
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              )}
            </AlertDialog>

            {/* RESEND BUTTON */}
            {user.reminderEmailSent && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-red-500/30 text-red-600 hover:bg-sky-50"
                  >
                    Re-Send
                  </Button>
                </AlertDialogTrigger>

                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Re-send Reminder Email?
                    </AlertDialogTitle>

                    <AlertDialogDescription>
                      Reminder email was already sent once.
                      Do you want to send it again to{" "}
                      <span className="font-medium text-foreground">
                        {user.email}
                      </span>
                      ?
                    </AlertDialogDescription>
                  </AlertDialogHeader>

                  <AlertDialogFooter>
                    <AlertDialogCancel>
                      Cancel
                    </AlertDialogCancel>

                    <AlertDialogAction
                      onClick={() =>
                        handleSingleReminder(user._id)
                      }
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Re-send Reminder
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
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
                  department: user.department,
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
                className="bg-sky-800 hover:bg-sky-900 text-white"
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
                  className="bg-red-600 hover:bg-red-700"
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
      <DataTable
            columns={columns}
            data={users}
            loading={isLoading}
            searchPlaceholder="Search registrations..."
            searchKeys={['name', 'email', 'mobile', 'city', 'state', 'department' , 'affiliation' , 'designation']}
          />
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
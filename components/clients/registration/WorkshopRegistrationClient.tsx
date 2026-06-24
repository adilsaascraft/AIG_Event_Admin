"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DataTable } from "@/components/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import AddWorkshopRegistrationForm from "@/components/forms/registration/AddWorkshopRegistrationForm";
import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import { formatExcelDate, getIndianFormattedDate } from "@/lib/formatIndianDate";
import EntitySkeleton from "@/components/EntitySkeleton";
import { ExportCsvButton } from "@/components/common/ExportCsvButton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/lib/imports";

export default function WorkshopRegistrationClient({
  eventId,
}: {
  eventId: string;
}) {
  const [viewMode, setViewMode] = useState<"table" | "email" | "form">("table");
  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/workshop-registrations`,
    fetcher
  );

  const [loadingId, setLoadingId] = useState<string | null>(null);
  // Email validation state
  const [email, setEmail] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  // Validated data
  const [validatedData, setValidatedData] = useState<{
    userId: string;
    eventRegistrationId: string;
  } | null>(null);
  const eventName = data?.event?.name || "Event";
  const [search, setSearch] = useState('')

  const [sendingReminderId, setSendingReminderId] = useState<string | null>(
    null,
  )
  const [bulkReminderLoading, setBulkReminderLoading] = useState(false)



  // -------------------------------------------------------
  // ✅ GROUP DATA: One row per USER with stacked workshops
  // -------------------------------------------------------
  const grouped = useMemo(() => {
    if (!data?.data) return [];

    return data.data.map((reg: any) => {
      const user = reg.userId ?? {};
      return {
        _id: reg._id,
        userName: user.name ?? "-",
        email: user.email ?? "-",
        mobile: user.mobile ?? "-",

        workshops: reg.workshops.map((ws: any) => ({
          subId: ws._id,
          workshopName: ws.workshopIds?.workshopName ?? "-",
          workshopCategory: ws.workshopIds?.workshopCategory ?? "-",
          hallName: ws.workshopIds?.hallName ?? "-",
          workshopType: ws.workshopIds?.workshopRegistrationType ?? "-",
          amount: ws.workshopIds?.amount ?? 0,
          isSuspended: ws.isSuspended ?? false,
        })),
      };
    });
  }, [data]);


  // search filter

  const filteredGrouped = useMemo(() => {
    if (!search) return grouped

    const q = search.toLowerCase()

    return grouped.filter((row: any) => {
      // user-level search
      if (
        row.userName.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        row.mobile.toLowerCase().includes(q)
      ) {
        return true
      }

      // workshop-level search
      return row.workshops.some(
        (ws: any) =>
          ws.workshopName.toLowerCase().includes(q) ||
          ws.workshopType.toLowerCase().includes(q) ||
          ws.hallName.toLowerCase().includes(q)
      )
    })
  }, [grouped, search])


  // -------------------------------------------------------
  // ✅ Suspend / Reactivate Handler (per workshop)
  // -------------------------------------------------------
  const handleSuspend = async (
    registrationId: string,
    subId: string,
    currentStatus: boolean
  ) => {
    try {
      setLoadingId(subId);

      const token = localStorage.getItem("token");
      if (!token) throw new Error("Token missing!");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/workshop-registrations/event-admin/${registrationId}/suspend/${subId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isSuspended: !currentStatus }),
        }
      );

      const result = await res.json();

      if (!res.ok) throw new Error(result.message);

      // Show toast based on new status
      if (currentStatus) {
        toast.success("Workshop reactivated successfully!", {
          description: getIndianFormattedDate(),
        });
      } else {
        toast.warning("Workshop suspended successfully!", {
          description: getIndianFormattedDate(),
        });
      }
      // refresh
      mutate();
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌");
    } finally {
      setLoadingId(null);
    }
  };

  // -------------------------
  // Email validation (FULL PAGE)
  // -------------------------
  const validateEmail = async () => {
    try {
      if (!email) return toast.error("Enter email");

      setEmailLoading(true);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Unauthorized");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/check-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ email }),
        }
      );

      const json = await res.json();
      if (!res.ok || !json.exists) throw new Error(json.message);

      setValidatedData({
        userId: json.existing.userId,
        eventRegistrationId: json.existing._id,
      });

      toast.success("Email validated");
      setViewMode("form");
    } catch (err: any) {
      toast.error(err.message || "Email validation failed");
    } finally {
      setEmailLoading(false);
    }
  };


  const handleSendReminder = async (registrationId: string) => {
    try {
      setSendingReminderId(registrationId)

      const token = localStorage.getItem('token')

      if (!token) {
        toast.error('Authentication token not found')
        return
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/workshop-reminder`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            registrationId,
          }),
        },
      )

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.message || 'Failed to send reminder')
      }

      toast.success('Reminder email sent successfully')
    } catch (error: any) {
      toast.error(error.message || 'Failed to send reminder email')
    } finally {
      setSendingReminderId(null)
    }
  }



  const handleBulkReminder = async () => {
    try {
      setBulkReminderLoading(true)

      const token = localStorage.getItem('token')

      if (!token) {
        toast.error('Authentication token not found')
        return
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/workshop-reminders`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        },
      )

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.message || 'Failed to send bulk reminders')
      }

      toast.success(result.message || 'Bulk reminder emails sent successfully')
    } catch (error: any) {
      toast.error(error.message || 'Failed to send bulk reminder emails')
    } finally {
      setBulkReminderLoading(false)
    }
  }


  // -------------------------------------------------------
  // TABLE COLUMNS (STACKED SAME AS ACCOMPANY STRUCTURE)
  // -------------------------------------------------------
  const columns: ColumnDef<any>[] = [
    {
      id: 'select',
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
    },

    // 1️⃣ USER NAME
    {
      accessorKey: 'userName',
      header: sortableHeader('Attendee Name'),
      cell: ({ row }) => (
        <div className="font-semibold text-gray-900">
          {row.original.userName}
        </div>
      ),
    },

    // 2️⃣ CONTACT DETAILS
    {
      accessorKey: 'email',
      header: 'Contact Details',
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-gray-900">{row.original.email}</div>
          <div className="text-sm text-gray-500">{row.original.mobile}</div>
        </div>
      ),
    },

    {
      accessorKey: 'workshops',
      header: sortableHeader('Workshop Name'),
      cell: ({ row }) => (
        <div>
          {row.original.workshops.map((ws: any, i: number) => (
            <div
              key={i}
              className="font-medium text-gray-900 mb-1 flex items-center gap-2"
            >
              <span className="font-bold text-blue-700">{i + 1}.</span>
              <span>{ws.workshopName}</span>
            </div>
          ))}
        </div>
      ),
    },

    // 4️⃣ TYPE (STACKED)
    {
      id: 'type',
      header: sortableHeader('Type'),
      cell: ({ row }) => (
        <div>
          {row.original.workshops.map((ws: any, i: number) => (
            <div
              key={i}
              className={`font-semibold ${
                ws.workshopType === 'Paid' ? 'text-green-800' : 'text-blue-700'
              } mb-1`}
            >
              {ws.workshopType}
            </div>
          ))}
        </div>
      ),
    },

    // 5️⃣ CATEGORY (STACKED)
    {
      id: 'category',
      header: sortableHeader('Category'),
      cell: ({ row }) => (
        <div>
          {row.original.workshops.map((ws: any, i: number) => (
            <div key={i} className="text-gray-900 mb-1 flex items-center gap-2">
              <span className="font-bold text-green-700">{i + 1}.</span>
              <span>{ws.workshopCategory}</span>
            </div>
          ))}
        </div>
      ),
    },

    // 6️⃣ HALL (STACKED)
    {
      id: 'hall',
      header: sortableHeader('Hall'),
      cell: ({ row }) => (
        <div>
          {row.original.workshops.map((ws: any, i: number) => (
            <div key={i} className="text-gray-900 mb-1">
              {ws.hallName}
            </div>
          ))}
        </div>
      ),
    },

    // 7️⃣ AMOUNT (STACKED)
    {
      id: 'amount',
      header: sortableHeader('Amount'),
      cell: ({ row }) => (
        <div>
          {row.original.workshops.map((ws: any, i: number) => (
            <div
              key={i}
              className={`font-semibold ${
                ws.amount > 0 ? 'text-green-800' : 'text-blue-700'
              } mb-1`}
            >
              {ws.amount}
            </div>
          ))}
        </div>
      ),
    },

    // 8️⃣ STATUS (STACKED)
    {
      accessorKey: 'isSuspended',
      header: 'Status',
      cell: ({ row }) => (
        <div>
          {row.original.workshops.map((ws: any, i: number) => (
            <span
              key={i}
              className={`px-2 py-1 rounded-md text-sm font-medium mb-1 block ${
                ws.isSuspended
                  ? 'bg-red-100 text-red-700'
                  : 'bg-green-100 text-green-700'
              }`}
            >
              {ws.isSuspended ? 'Suspended' : 'Active'}
            </span>
          ))}
        </div>
      ),
    },

    {
      id: 'reminder',
      header: 'Reminder Email',
      cell: ({ row }) => {
        const registrationId = row.original._id

        return (
          <Button
            size="sm"
            className="bg-sky-800 hover:bg-sky-900"
            disabled={sendingReminderId === registrationId}
            onClick={() => handleSendReminder(registrationId)}
          >
            {sendingReminderId === registrationId
              ? 'Sending...'
              : 'Send Reminder'}
          </Button>
        )
      },
    },


    // 9️⃣ ACTIONS (STACKED)
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const regId = row.original._id
        return (
          <div>
            {row.original.workshops.map((ws: any, i: number) => (
              <AlertDialog key={i}>
                <AlertDialogTrigger asChild>
                  <Button
                    key={i}
                    size="sm"
                    className={`px-2 py-1 rounded-md text-sm font-medium mb-1 block ${
                      ws.isSuspended
                        ? 'bg-green-700 hover:bg-green-800 gap-3'
                        : 'bg-red-700 hover:bg-red-800'
                    } mb-1`}
                  >
                    {ws.isSuspended ? 'Reactivate' : 'Suspend'}
                  </Button>
                </AlertDialogTrigger>

                <AlertDialogContent className="max-w-sm rounded-md border p-5">
                  <AlertDialogHeader
                    className={`${
                      ws.isSuspended ? 'bg-green-700' : 'bg-red-700'
                    } -mx-5 -mt-5 px-5 py-2 rounded-t-md`}
                  >
                    <AlertDialogTitle className="text-white text-base font-semibold">
                      Please Confirm
                    </AlertDialogTitle>
                  </AlertDialogHeader>

                  <div className="mt-4 text-[15px] text-gray-800 leading-relaxed">
                    <p>
                      This action will{' '}
                      {ws.isSuspended ? (
                        <span className="font-semibold text-green-700">
                          reactivate
                        </span>
                      ) : (
                        <span className="font-semibold text-red-700">
                          suspend
                        </span>
                      )}{' '}
                      workshop:{' '}
                      <span className="font-semibold">{ws.workshopName}</span>
                    </p>
                  </div>

                  <AlertDialogFooter className="mt-6 flex justify-end space-x-3">
                    <AlertDialogCancel className="bg-gray-100 text-gray-800 hover:bg-gray-200 rounded-md px-4 py-2 text-sm font-medium">
                      Cancel
                    </AlertDialogCancel>

                    <AlertDialogAction
                      disabled={loadingId === ws.subId}
                      onClick={() =>
                        handleSuspend(regId, ws.subId, ws.isSuspended)
                      }
                      className={`${
                        ws.isSuspended
                          ? 'bg-green-700 hover:bg-green-800'
                          : 'bg-red-700 hover:bg-red-800'
                      } text-white rounded-md px-4 py-2 text-sm font-medium`}
                    >
                      {loadingId === ws.subId ? 'Please wait...' : 'Confirm'}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ))}
          </div>
        )
      },
    },
  ]

  // -------------------------------------------------------
  // Loading & Error UI
  // -------------------------------------------------------
  if (isLoading) return <EntitySkeleton title="Workshop Registration Data" />;
  if (error)
    return (
      <div className="p-4 text-red-600">
        Failed to load workshop registration data.
      </div>
    );

  return (
    <div className="bg-background text-foreground">
      {/* -------- TABLE VIEW -------- */}
      {viewMode === 'table' && (
        <>
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold">
              Workshop Registrations
            </h1>

            <div className="flex flex-col sm:flex-row gap-2">
              <ExportCsvButton
                endpoint={`/api/event-admin/events/${eventId}/workshop-registrations`}
                fileName={`${eventName.replace(/\s+/g, '_')}_Workshop_Registrations`}
                transform={(res) => {
                  const rows = res.data || []

                  return rows.flatMap((r: any) => {
                    const user = r.userId || {}

                    return (r.workshops || []).map((ws: any) => {
                      const workshop = ws.workshopIds || {}

                      return {
                        Prefix: user.prefix || '',
                        Name: user.name || '',
                        Gender: user.gender || '',
                        Email: user.email || '',
                        Mobile: user.mobile || '',

                        WorkshopName: workshop.workshopName || '',
                        WorkshopCategory: workshop.workshopCategory || '',
                        HallName: workshop.hallName || '',
                        WorkshopType: workshop.workshopRegistrationType || '',
                        Amount: workshop.amount || 0,

                        RegistrationType: r.registrationType || '',
                        PaymentStatus: r.paymentStatus || '',
                        SpotRegistration: r.spotRegistration ? 'Yes' : 'No',
                        Suspended: ws.isSuspended ? 'Yes' : 'No',

                        TotalAmount: r.totalAmount || 0,

                        CreatedAt: formatExcelDate(r.createdAt),
                        UpdatedAt: formatExcelDate(r.updatedAt),
                      }
                    })
                  })
                }}
              />

              <Button
                className="bg-sky-800 hover:bg-sky-900"
                onClick={() => setViewMode('email')}
              >
                + Add Registration
              </Button>

              <Button
                variant="outline"
                disabled={bulkReminderLoading}
                onClick={handleBulkReminder}
              >
                {bulkReminderLoading
                  ? 'Sending...'
                  : 'Send Bulk Reminder Email'}
              </Button>

              {/* Fourth button here */}
            </div>
          </div>

          <DataTable data={filteredGrouped} columns={columns} />
        </>
      )}

      {/* -------- EMAIL VIEW -------- */}
      {viewMode === 'email' && (
        <div className="p-6 max-w-2xl mx-auto">
          <div className="bg-sky-50 border-none p-6 flex flex-col items-center space-y-4 rounded-md">
            <h2 className="text-xl font-semibold">
              Add Workshop Registration — Verify Email
            </h2>

            <p className="text-center text-sm md:text-base">
              Enter the user email to check duplicates and prefill data if
              available.
            </p>

            <div className="w-full flex flex-col items-center gap-3">
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter registered email"
                className="max-w-md bg-white"
              />

              <div className="flex gap-2">
                <Button
                  onClick={validateEmail}
                  disabled={emailLoading}
                  className="bg-sky-800 text-white hover:bg-sky-900"
                >
                  {emailLoading ? 'Validating...' : 'Validate'}
                </Button>
              </div>
            </div>

            <div className="mt-4">
              <Button variant="ghost" onClick={() => setViewMode('table')}>
                Back to table
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* -------- FORM VIEW -------- */}
      {viewMode === 'form' && validatedData && (
        <div className="p-4">
          <div className="flex items-center mb-4">
            <Button variant="ghost" onClick={() => setViewMode('table')}>
              Back
            </Button>
            <h2 className="flex-1 text-center text-xl font-semibold">
              Add Workshop Registration
            </h2>
            <div className="w-16" />
          </div>

          <AddWorkshopRegistrationForm
            eventId={eventId}
            userId={validatedData.userId}
            eventRegistrationId={validatedData.eventRegistrationId}
            onSuccess={async () => {
              await mutate()
              setViewMode('table')
            }}
          />
        </div>
      )}
    </div>
  )
}

// -------------------------------------------------------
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
  HeaderComponent.displayName = `SortableHeader(${label})`;
  return HeaderComponent;
}

"use client";

import { useMemo, useState } from "react";
import AddBanquetRegistrationForm from "@/components/forms/registration/AddBanquetRegistrationForm";
import useSWR, { mutate } from "swr";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DataTable } from "@/components/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";
import * as XLSX from "xlsx";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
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

type AttendeeRow = {
  parentId: string;    // registration document id (record._id)
  subId: string;       // sub entry id (pb._id)
  type: "Self" | "Accompany" | "Other";
  fullName: string;
  regNum: string;
  relation: string;
  gender: string;
  age: number | string;
  isSuspended: boolean;
};

export default function BanquetRegistrationClient({ eventId }: { eventId: string }) {
  // viewMode matches ConferenceRegistrationClient
  const [viewMode, setViewMode] = useState<"table" | "email" | "form">("table");
  const SWR_KEY = `${process.env.NEXT_PUBLIC_API_URL}/api/banquet-registrations/event-admin/events/${eventId}/paid`;
  const { data, isLoading, error } = useSWR(SWR_KEY, fetcher);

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

  // Group API data: one row per user, attendees stacked — use pb._id as subId and record._id as parent
  const grouped = useMemo(() => {
    if (!data?.data) return [];

    return data.data.map((record: any) => {
      const user = record.user ?? {};
      const registration = record.registration ?? {};
      const paidBanquets = record.paidBanquets ?? [];

      const attendees: AttendeeRow[] = paidBanquets
        .map((pb: any) => {
          const subId = pb._id;               // ALWAYS paidBanquet parent ID
          const parentId = record._id;        // registration document id
          const isSuspended = !!pb.isSuspended; // ALWAYS from parent

          // 1️⃣ Self
          if (pb.userId) {
            return {
              parentId,
              subId,
              type: "Self",
              fullName: user.name || "-",
              regNum: registration.regNum || "Not Available",
              relation: "Self",
              gender: "-",
              age: "-",
              mealPreference: "-",
              isSuspended,
            };
          }

          // 2️⃣ Accompany
          if (pb.accompanyDetails) {
            const a = pb.accompanyDetails;
            return {
              parentId,
              subId,                // correct id to send API
              type: "Accompany",
              fullName: a.fullName || "-",
              regNum: a.regNum || "Not Available",
              relation: a.relation || "-",
              gender: a.gender || "-",
              age: a.age ?? "-",
              mealPreference: a.mealPreference || "-",
              isSuspended,          // ← FIXED!! always from parent pb
            };
          }

          // 3️⃣ Other
          if (pb.otherName) {
            return {
              parentId,
              subId,
              type: "Other",
              fullName: pb.otherName || "-",
              regNum: "Not Available",
              relation: "Other",
              gender: pb.gender ?? "-",
              age: pb.age ?? "-",
              mealPreference: pb.mealPreference ?? "-",
              isSuspended,
            };
          }

          return null;
        })
        .filter(Boolean) as AttendeeRow[];


      return {
        registrationId: record._id,
        userName: user.name || "-",
        userEmail: user.email || "-",
        userMobile: user.mobile || "-",
        userRegNum: registration?.regNum || "Not Available",
        slabName: registration?.registrationSlabId?.slabName || "-",
        slabAmount: registration?.registrationSlabId?.amount ?? 0,
        attendees,
      };
    });
  }, [data]);

  // Suspend / Reactivate per attendee (uses registrationId = parent id, subId = pb._id)
  const handleSuspend = async (registrationId: string, subId: string, currentStatus: boolean) => {
    console.log("Submitting data:", registrationId, subId, currentStatus);

    try {
      setLoadingId(subId);

      const token = localStorage.getItem("token");
      if (!token) throw new Error("Unauthorized! Token not found.");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/banquet-registrations/event-admin/${registrationId}/suspend/${subId}`,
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
      if (!res.ok) throw new Error(result.message || "Failed to update status");

      if (currentStatus) {
        toast.success("Attendee reactivated successfully!", {
          description: getIndianFormattedDate(),
        });
      } else {
        toast.warning("Attendee suspended successfully!", {
          description: getIndianFormattedDate(),
        });
      }

      await mutate(SWR_KEY);
    } catch (err: any) {
      toast.error(err?.message || "Something went wrong ❌");
    } finally {
      setLoadingId(null);
    }
  };


  // Export to Excel
  const handleExport = () => {
    try {
      if (!grouped.length) {
        toast.info("No data to export.");
        return;
      }

      const exportData = grouped.flatMap((user: any) =>
        user.attendees.map((a: any) => ({
          "User Name": user.userName,
          "Reg. No.": user.userRegNum,
          Email: user.userEmail,
          Mobile: user.userMobile,
          "Attendee Name": a.fullName,
          "Attendee Reg. No.": a.regNum,
          Type: a.type,
          Relation: a.relation,
          Gender: a.gender,
          Age: a.age,
          "Meal Preference": a.mealPreference,
          Suspended: a.isSuspended ? "Yes" : "No",
        }))
      );

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Paid Banquets");

      const date = new Date().toISOString().split("T")[0];
      const safeName = eventName.replace(/\s+/g, "").toUpperCase();
      const fileName = `${safeName}_${date}_PaidBanquets.xlsx`;

      XLSX.writeFile(workbook, fileName);
      toast.success(`Exported successfully as ${fileName}`);
    } catch {
      toast.error("Export failed ❌");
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

  // Columns — stacked attendees (one table row per user); give `id` to columns without accessorKey
  const columns: ColumnDef<any>[] = [
    // Checkbox column
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox checked={row.getIsSelected()} onCheckedChange={(v) => row.toggleSelected(!!v)} />
      ),
      enableSorting: false,
    },

    // 1. User Name & Reg No
    {
      id: "user",
      header: sortableHeader("User Name & Reg. No."),
      cell: ({ row }) => (
        <div>
          <div className="font-semibold text-gray-900">{row.original.userName}</div>
          <div className="text-sm text-gray-500">{row.original.userRegNum}</div>
        </div>
      ),
    },

    // 2. Contact Details
    {
      id: "contact",
      header: "Contact Details",
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-gray-900">{row.original.userEmail}</div>
          <div className="text-sm text-gray-500">{row.original.userMobile}</div>
        </div>
      ),
    },

    // 3. Attendee Name & Reg No (stacked)
    {
      id: "attendees",
      header: sortableHeader("Attendee Name & Reg. No."),
      cell: ({ row }) => (
        <div>
          {row.original.attendees.map((a: AttendeeRow, i: number) => (
            <div key={`${row.original.registrationId}_${a.subId ?? i}_attendee`} className="mb-1">
              <div className="font-medium text-gray-900">{a.fullName}</div>
              <div className="text-sm text-gray-500">{a.regNum}</div>
            </div>
          ))}
        </div>
      ),
    },

    // 4. Type (stacked)
    {
      id: "type",
      header: sortableHeader("Type"),
      cell: ({ row }) => (
        <div>
          {row.original.attendees.map((a: AttendeeRow, i: number) => (
            <div
              key={`${row.original.registrationId}_${a.subId ?? i}_type`}
              className="text-gray-900 mb-1"
            >
              {a.type}
            </div>
          ))}
        </div>
      ),
    },

    // 5. Relation (stacked)
    {
      id: "relation",
      header: sortableHeader("Relation"),
      cell: ({ row }) => (
        <div>
          {row.original.attendees.map((a: AttendeeRow, i: number) => (
            <div
              key={`${row.original.registrationId}_${a.subId ?? i}_relation`}
              className="text-gray-900 mb-1"
            >
              {a.relation}
            </div>
          ))}
        </div>
      ),
    },

    // 6. Gender (stacked)
    {
      id: "gender",
      header: sortableHeader("Gender"),
      cell: ({ row }) => (
        <div>
          {row.original.attendees.map((a: AttendeeRow, i: number) => (
            <div
              key={`${row.original.registrationId}_${a.subId ?? i}_gender`}
              className="capitalize text-gray-900 mb-1"
            >
              {a.gender}
            </div>
          ))}
        </div>
      ),
    },

    // 7. Age (stacked)
    {
      id: "age",
      header: sortableHeader("Age"),
      cell: ({ row }) => (
        <div>
          {row.original.attendees.map((a: AttendeeRow, i: number) => (
            <div
              key={`${row.original.registrationId}_${a.subId ?? i}_age`}
              className="text-gray-900 mb-1"
            >
              {a.age}
            </div>
          ))}
        </div>
      ),
    },
    // 9. Status (stacked)
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <div>
          {row.original.attendees.map((a: AttendeeRow, i: number) => (
            <span
              key={`${row.original.registrationId}_${a.subId ?? i}_status`}
              className={`px-2 py-1 rounded-md text-sm font-medium mb-1 block ${a.isSuspended ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
                }`}
            >
              {a.isSuspended ? "Suspended" : "Active"}
            </span>
          ))}
        </div>
      ),
    },

    // 10. Actions (stacked AlertDialog per attendee)
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const r = row.original;
        return (
          <div className="flex flex-col gap-2">
            {r.attendees.map((att: AttendeeRow) => {
              const isSuspended = !!att.isSuspended;
              const subId = att.subId;
              const registrationId = att.parentId; // record._id (the parent registration document)

              return (
                <AlertDialog key={`${registrationId}_${subId}_action`}>
                  <AlertDialogTrigger asChild>
                    <Button
                      size="sm"
                      className={`${isSuspended ? "bg-green-700 hover:bg-green-800" : "bg-red-700 hover:bg-red-800"
                        }`}
                    >
                      {isSuspended ? "Reactivate" : "Suspend"}
                    </Button>
                  </AlertDialogTrigger>

                  <AlertDialogContent className="max-w-sm rounded-md border border-gray-300 p-5">
                    <AlertDialogHeader
                      className={`${isSuspended ? "bg-green-700" : "bg-red-700"
                        } -mx-5 -mt-5 px-5 py-2 rounded-t-md`}
                    >
                      <AlertDialogTitle className="text-white text-base font-semibold">
                        Please Confirm
                      </AlertDialogTitle>
                    </AlertDialogHeader>

                    <div className="mt-4 text-[15px] text-gray-800 leading-relaxed" id={`banquet-desc-${registrationId}-${subId}`}>
                      <p>
                        This action will{" "}
                        {isSuspended ? (
                          <span className="font-semibold text-green-700">reactivate</span>
                        ) : (
                          <span className="font-semibold text-red-700">suspend</span>
                        )}{" "}
                        <span className="font-semibold">{att.fullName}</span>.
                      </p>

                      {!isSuspended && (
                        <p className="mt-3 text-red-700 text-sm italic">
                          Note: They will be restricted from event features until reactivated.
                        </p>
                      )}
                    </div>

                    <AlertDialogFooter className="mt-6 flex justify-end space-x-3">
                      <AlertDialogCancel className="bg-gray-100 text-gray-800 hover:bg-gray-200 rounded-md px-4 py-2 text-sm font-medium">
                        Cancel
                      </AlertDialogCancel>

                      <AlertDialogAction
                        disabled={loadingId === subId}
                        onClick={() => handleSuspend(registrationId, subId, isSuspended)}
                        className={`${isSuspended ? "bg-green-700 hover:bg-green-800" : "bg-red-700 hover:bg-red-800"
                          } text-white rounded-md px-4 py-2 text-sm font-medium`}
                      >
                        {loadingId === subId ? "Please wait..." : "Confirm"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              );
            })}
          </div>
        );
      },
    },
  ];

  // Loading & Error UI
  if (isLoading) return <EntitySkeleton title="Paid Banquet Registrations" />;
  if (error)
    return (
      <div className="p-4 text-red-600">
        Failed to load banquet registration data.
      </div>
    );

  return (
    <div className="bg-background text-foreground">

      {/* -------- TABLE VIEW -------- */}
      {viewMode === "table" && (
        <>
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold">Banquet Registrations</h1>
            <div className="flex gap-3">
              <Button className="bg-sky-800 hover:bg-sky-900" onClick={() => setViewMode("email")}>
                + Add Banquet
              </Button>
              <Button className="bg-sky-800 hover:bg-sky-900" onClick={handleExport}>
                Export Data
              </Button>
            </div>
          </div>

          <DataTable data={grouped} columns={columns} />
        </>
      )}

      {/* -------- EMAIL VIEW -------- */}
      {viewMode === "email" && (
        <div className="p-6 max-w-2xl mx-auto">
          <div className="bg-sky-50 border-none p-6 flex flex-col items-center space-y-4 rounded-md">
            <h2 className="text-xl font-semibold">
              Add Banquet — Verify Email
            </h2>

            <p className="text-center text-sm md:text-base">
              Enter the user email to check duplicates and prefill data if available.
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
                  {emailLoading ? "Validating..." : "Validate"}
                </Button>
              </div>
            </div>

            <div className="mt-4">
              <Button variant="ghost" onClick={() => setViewMode("table")}>
                Back to table
              </Button>
            </div>
          </div>
        </div>
      )}


      {/* -------- FORM VIEW -------- */}
      {viewMode === "form" && validatedData && (
        <div className="p-4">
          <div className="flex items-center mb-4">
            <Button variant="ghost" onClick={() => setViewMode("table")}>Back</Button>
            <h2 className="flex-1 text-center text-xl font-semibold">Add Banquet</h2>
            <div className="w-16" />
          </div>

          <AddBanquetRegistrationForm
            eventId={eventId}
            userId={validatedData.userId}
            eventRegistrationId={validatedData.eventRegistrationId}
            onSuccess={async () => {
              await mutate(SWR_KEY);
              setViewMode("table");
            }}
          />
        </div>
      )}
    </div>
  );
}

// Helper for sortable headers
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

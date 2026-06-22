"use client";
import { ExportCsvButton } from "@/components/common/ExportCsvButton";
import { useMemo, useState } from "react";
import useSWR from "swr";
import AddEventRegistrationForm from "@/components/forms/registration/AddEventRegistrationForm";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DataTable } from "@/components/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown, Edit } from "lucide-react";
import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";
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
import { Input } from "@/components/ui/input";
import clsx from "clsx";
import HighlightText from "@/components/HighlightText";
import { getCategoryColor } from "@/utils/categoryColors";

export default function ConferenceRegistrationClient({
  eventId,
}: {
  eventId: string;
}) {
  // viewMode: 'table' | 'email' | 'form'
  const [viewMode, setViewMode] = useState<"table" | "email" | "form">("table");
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingRegistration, setEditingRegistration] = useState<any | null>(null);
  const [prefillEmail, setPrefillEmail] = useState<string | null>(null);
  const [validatingEmail, setValidatingEmail] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/registrations`,
    fetcher
  );

  const registrations = useMemo(() => data?.data ?? [], [data]);
  const eventName = data?.event?.name || "Event";

  // ---------------- Handlers ----------------

  const handleAdd = () => {
    setFormMode("create");
    setEditingRegistration(null);
    setPrefillEmail(null);
    setViewMode("email");
  };

  const handleEdit = (rowData: any) => {
    setFormMode("edit");

    // 🔹 MAP DYNAMIC
    const dynamic: Record<string, any> = {};
    (rowData.dynamicFormAnswers || []).forEach((item: any) => {
      dynamic[item.id] = item.value;
    });

    // 🔹 MAP SLAB ADDITIONAL
    const slabFields: Record<string, any> = {};
    (rowData.additionalAnswers || []).forEach((item: any) => {
      slabFields[item.id] = item.value;
    });

    setEditingRegistration({
      _id: rowData._id,
      registrationType: rowData.registrationType,
      userId: rowData.userId || '',

      // 🔹 Static
      prefix: rowData.prefix || '',
      name: rowData.name || '',
      email: rowData.email || '',
      mobile: rowData.mobile || '',
      gender: rowData.gender || '',
      affiliation: rowData.affiliation || '',
      designation: rowData.designation || '',
      department: rowData.department || '',

      address: rowData.address || '',
      country: rowData.country || '',
      state: rowData.state || '',
      city: rowData.city || '',
      pincode: rowData.pincode || '',

      mciRegistered: rowData.mciRegistered || 'no',
      mciNumber: rowData.mciNumber || '',
      mciState: rowData.mciState || '',

      // 🔥 IMPORTANT
      dynamic,

      slab: {
        slabId: rowData.registrationSlabId?._id || '',
        amount: rowData.registrationSlabId?.amount || 0,
        fields: slabFields,
      },
    })

    setPrefillEmail(null);
    setViewMode("form");
  };

  const handleFormSuccess = async (message?: string) => {
    if (message) toast.success(message);
    setEditingRegistration(null);
    setPrefillEmail(null);
    setViewMode("table");
    await mutate();
  };

  const handleSuspend = async (registration: any) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Unauthorized! Token not found.");

      setLoadingId(registration._id);

      const newState = !registration.isSuspended;

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/registrations/${registration._id}/suspension`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isSuspended: newState }),
        }
      );

      const result = await res.json();

      if (!res.ok) throw new Error(result.message || "Failed to update registration status");

      if (newState) {
        toast.warning("Registration suspended successfully!", {
          description: getIndianFormattedDate(),
        });
      } else {
        toast.success("Registration reactivated successfully!", {
          description: getIndianFormattedDate(),
        });
      }

      await mutate();
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌");
    } finally {
      setLoadingId(null);
    }
  };





  // ---------------- EMAIL VALIDATION (FINAL FIX) ----------------

  const validateEmailAndOpenForm = async (email: string) => {
    try {
      setValidatingEmail(true);

      const token = localStorage.getItem("token");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/check-user-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        toast.error(data?.message || "Email validation failed.");
        return;
      }

      if (data.exists && data.user) {
        const user = data.user;

        setEditingRegistration({
          userId: user._id,

          // 🔹 Basic
          prefix: user.prefix ?? "",
          name: user.name ?? "",
          email: user.email ?? "",
          mobile: user.mobile ?? "",
          gender: user.gender ?? "",

          // 🔹 Professional
          affiliation: user.affiliation ?? "",
          designation: user.designation ?? "",
          department: user.department ?? "",

          // 🔹 Address
          address: user.address ?? "",
          country: user.country ?? "",
          state: user.state ?? "",
          city: user.city ?? "",
          pincode: user.pincode ?? "",

          // 🔹 Medical (NEW)
          mciRegistered: user.mciRegistered ?? "no",
          mciNumber: user.mciNumber ?? "",
          mciState: user.mciState ?? "",
        });

        toast.success(data.message || "User found. Details auto-filled.");

        setFormMode("create");
        setPrefillEmail(user.email);
        setViewMode("form");

        return;
      }

      if (!data.exists) {
        toast.error(
          data.message || "No user found with this email. Please create a new user."
        );
        return;
      }
    } catch (error: any) {
      console.error("Email validation error:", error);
      toast.error("Something went wrong while validating email.");
    } finally {
      setValidatingEmail(false);
    }
  };


  // ------------- Table Columns ----------------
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
        const categoryId = row.original.cardProfileId?._id || ''
        const categoryName =
          row.original.cardProfileId?.CardProfileName || 'N/A'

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
        )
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
                : type === 'On-Spot Registration'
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

    {
          header: sortableHeader("Registration Time"),
          accessorKey: "startDateTime",
          cell: ({ row }) => {
            const dt = row.original?.createdAt
    
            if (!dt) {
              return (
                <span className="text-muted-foreground">
                  N/A
                </span>
              )
            }
    
            return (
              <div className="flex flex-col">
                <span className="font-medium">
                  {getIndianFormattedDate(new Date(dt))}
                </span>
              </div>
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
    {
      accessorKey: 'isSuspended',
      header: 'Status',
      cell: ({ row }) => (
        <span
          className={`px-2 py-1 rounded-md text-sm font-medium ${
            row.original.isSuspended
              ? 'bg-red-100 text-red-700'
              : 'bg-green-100 text-green-700'
          }`}
        >
          {row.original.isSuspended ? 'Suspended' : 'Active'}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const reg = row.original
        const isSuspended = reg.isSuspended

        return (
          <div className="flex items-center gap-2">
            {/* EDIT BUTTON (new) */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleEdit(reg)}
              className="flex items-center gap-2"
            >
              <Edit size={14} />
              Edit
            </Button>

            {/* SUSPEND (existing) */}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  className={`${
                    isSuspended
                      ? 'bg-green-700 hover:bg-green-800'
                      : 'bg-red-700 hover:bg-red-800'
                  } text-white`}
                  size="sm"
                >
                  {isSuspended ? 'Reactivate' : 'Suspend'}
                </Button>
              </AlertDialogTrigger>

              <AlertDialogContent className="max-w-sm rounded-md border border-gray-300 p-5">
                <AlertDialogHeader
                  className={`${isSuspended ? 'bg-green-700' : 'bg-red-700'} -mx-5 -mt-5 px-5 py-2 rounded-t-md`}
                >
                  <AlertDialogTitle className="text-white text-base font-semibold">
                    Please Confirm
                  </AlertDialogTitle>
                </AlertDialogHeader>

                <div className="mt-4 text-[15px] text-gray-800 leading-relaxed">
                  <p>
                    This action will{' '}
                    {isSuspended ? (
                      <span className="font-semibold text-green-700">
                        reactivate
                      </span>
                    ) : (
                      <span className="font-semibold text-red-700">
                        suspend
                      </span>
                    )}{' '}
                    <span className="font-semibold">{reg.name}</span>’s
                    registration.
                  </p>
                  {!isSuspended && (
                    <p className="mt-3 text-red-700 text-sm italic">
                      Note: The attendee will be restricted from accessing event
                      features until reactivated.
                    </p>
                  )}
                </div>

                <AlertDialogFooter className="mt-6 flex justify-end space-x-3">
                  <AlertDialogCancel className="bg-gray-100 text-gray-800 hover:bg-gray-200 rounded-md px-4 py-2 text-sm font-medium">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    disabled={loadingId === reg._id}
                    onClick={() => handleSuspend(reg)}
                    className={`${isSuspended ? 'bg-green-700 hover:bg-green-800' : 'bg-red-700 hover:bg-red-800'} text-white rounded-md px-4 py-2 text-sm font-medium`}
                  >
                    {loadingId === reg._id ? 'Please wait...' : 'Confirm'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )
      },
    },
  ]

  // Loading & error
  if (isLoading) return <EntitySkeleton title="Conference Registration Data" />;
  // if (error) return <div className="p-4 text-red-600">Failed to load registration data.</div>;

  // ------------- Render different views ----------------
  return (
    <div className="bg-background text-foreground">
      {/* HEADER + ACTIONS (TABLE ONLY) */}
      {viewMode === 'table' && (
        <div className="mb-4 flex flex-col md:flex-row md:justify-between md:items-center">
          <h1 className="text-2xl font-bold mb-3 md:mb-0">
            Conference Registrations
          </h1>

          <div className="flex flex-col justify-between flex-row gap-2">
            <ExportCsvButton
              endpoint={`/api/event-admin/events/${eventId}/registrations`}
              fileName={`${eventName.replace(/\s+/g, '_')}_Registration`}
              transform={(res) => {
                const rows = res.data || []

                return rows.map((r: any) => {
                  // 🔹 Dynamic Form Answers
                  const dynamicAnswers: Record<string, any> = {}
                  ;(r.dynamicFormAnswers || []).forEach((item: any) => {
                    let value = item.value

                    if (Array.isArray(value)) {
                      value = value.join(', ')
                    }

                    dynamicAnswers[item.label] = value || ''
                  })

                  // 🔹 Additional Answers
                  const additionalAnswers: Record<string, any> = {}
                  ;(r.additionalAnswers || []).forEach((item: any) => {
                    let value = item.value

                    if (Array.isArray(value)) {
                      value = value.join(', ')
                    }

                    // if file exists → use fileUrl
                    if (item.fileUrl) {
                      value = item.fileUrl
                    }

                    additionalAnswers[item.label] = value || ''
                  })

                  return {
                    // ✅ Basic Fields
                    regNum: r.regNum,
                    prefix: r.prefix,
                    name: r.name,
                    gender: r.gender,
                    email: r.email,
                    mobile: r.mobile,
                    designation: r.designation,
                    affiliation: r.affiliation,
                    country: r.country,
                    city: r.city,
                    state: r.state,
                    address: r.address,
                    pincode: r.pincode,
                    mciNumber: r.mciNumber,
                    mciState: r.mciState,
                    department: r.department,
                    alternateEmail: r.alternateEmail,
                    alternateMobile: r.alternateMobile,

                    // ✅ Slab
                    'Slab Category': r.registrationSlabId?.slabName || '',
                    Amount: r.registrationSlabId?.amount || '',

                    // ✅ Slab
                    'Badge Category': r.cardProfileId?.CardProfileName || '',
                    'Registration By':
                      r.sponsorId?.sponsorName ||
                      r.eventAdminId?.name ||
                      'Self',
                    registrationType: r.registrationType,

                    // ✅ Flags
                    spotRegistration: r.spotRegistration,
                    isPaid: r.isPaid,
                    regNumGenerated: r.regNumGenerated,
                    isSuspended: r.isSuspended,

                    // ✅ Dynamic + Additional (flattened)
                    ...dynamicAnswers,
                    ...additionalAnswers,

                    // ✅ Date
                    createdAt: r.createdAt
                      ? new Date(r.createdAt).toLocaleString()
                      : '',
                  }
                })
              }}
            />
            <Button
              onClick={handleAdd}
              className="bg-sky-800 text-white hover:bg-sky-900"
            >
              + Add Registration
            </Button>
          </div>
        </div>
      )}

      {/* --------- VIEW: EMAIL VALIDATION (full page) --------- */}
      {viewMode === 'email' && (
        <div className="p-6 max-w-2xl mx-auto">
          <div className="bg-sky-50 border-none p-6 flex flex-col items-center space-y-4 rounded-md">
            <h2 className="text-xl font-semibold">
              Add Registration — Verify Email
            </h2>
            <p className="text-center text-sm md:text-base">
              Enter the attendee email to check duplicates and prefill data if
              available.
            </p>

            <EmailValidationCard
              validating={validatingEmail}
              onValidate={(email) => validateEmailAndOpenForm(email)}
            />
            <div className="mt-4">
              <Button variant="ghost" onClick={() => setViewMode('table')}>
                Back to table
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* --------- VIEW: FORM (full page) --------- */}
      {viewMode === 'form' && (
        <div className="p-4 w-full">
          {/* Header Row */}
          <div className="flex mb-4 items-center w-full">
            {/* Left: Back button */}
            <div className="flex-1">
              <Button
                variant="ghost"
                onClick={() => {
                  setViewMode('table')
                  setEditingRegistration(null)
                  setPrefillEmail(null)
                }}
              >
                Back
              </Button>
            </div>

            {/* Center: Title */}
            <div className="flex-1 text-center">
              <h2 className="text-xl font-semibold">
                {formMode === 'edit' ? 'Edit Registration' : 'Add Registration'}
              </h2>
            </div>

            {/* Right: Empty flex item to keep title centered */}
            <div className="flex-1"></div>
          </div>

          <AddEventRegistrationForm
            key={editingRegistration?._id || 'new'}
            eventId={eventId}
            mode={formMode === 'edit' ? 'edit' : 'create'}
            defaultValues={editingRegistration ?? undefined}
            registrationType={editingRegistration?.registrationType}
            registrationId={editingRegistration?._id}
            disableEmail={!!prefillEmail}
            onSuccess={async (msg?: string) => handleFormSuccess(msg)}
          />
        </div>
      )}

      {/* --------- VIEW: TABLE (default) --------- */}
      {viewMode === 'table' && (
        <div>
          <DataTable
            columns={columns}
            data={registrations}
            loading={isLoading}
            searchPlaceholder="Search registrations..."
            searchKeys={['name', 'email', 'mobile', 'city', 'state', 'regNum']}
          />
        </div>
      )}
    </div>
  )
}

// ---------------- Helper components / functions ----------------

function EmailValidationCard({ validating, onValidate }: { validating?: boolean; onValidate: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const validateAndProceed = () => {
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    onValidate(email.trim());
  };

  return (
    <div className="w-full flex flex-col items-center gap-3">
      <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter attendee email" className="max-w-md bg-white" />
      <div className="flex gap-2">
        <Button onClick={validateAndProceed} disabled={validating} className="bg-sky-800 text-white hover:bg-sky-900">{validating ? "Validating..." : "Validate"}</Button>
      </div>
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

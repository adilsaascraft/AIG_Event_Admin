"use client";
import { ExportCsvButton } from "@/components/common/ExportCsvButton";
import { useMemo, useState } from "react";
import useSWR from "swr";
import AddSpotRegistrationForm from "@/components/forms/onsite/AddSpotRegistrationForm";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DataTable } from "@/components/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";
import { Input } from "@/components/ui/input";
import { formatExcelDate } from "@/utils/date";



export default function SpotRegistrationClient({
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

 const { data, isLoading, error , mutate } = useSWR(
  `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/spot-registrations`,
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

  setEditingRegistration({
    _id: rowData._id, // ✅ IMPORTANT
    userId: rowData.userId || "",

    prefix: rowData.prefix || "",
    name: rowData.name || "",
    email: rowData.email || "",
    mobile: rowData.mobile || "",
    gender: rowData.gender || "",
    affiliation: rowData.affiliation || "",
    designation: rowData.designation || "",
    department: rowData.department || "",

    address: rowData.address || "",
    country: rowData.country || "",
    state: rowData.state || "",
    city: rowData.city || "",
    pincode: rowData.pincode || "",

    mciRegistered: rowData.mciRegistered || "no",
    mciNumber: rowData.mciNumber || "",
    mciState: rowData.mciState || "",
  });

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

 // ---------------- EMAIL VALIDATION (FINAL FIX) ----------------

 const validateEmailAndOpenForm = async (email: string) => {
  try {
   setValidatingEmail(true);

   const token = localStorage.getItem("token");
   const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/check-email-exist`,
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

   // ❌ CASE 1: Already registered → DO NOTHING
   if (!data.success) {
    toast.error(data.message || "This email is already registered.");
    return;
   }

   // ✅ CASE 2: User exists → PREFILL FORM
   if (data.success && data.data) {
    const user = data.data;
    setEditingRegistration({
     userId: user._id,

     prefix: user.prefix ?? "",
     name: user.name ?? "",
     email: user.email ?? "",
     mobile: user.mobile ?? "",
     gender: user.gender ?? "",

     affiliation: user.affiliation ?? "",
     designation: user.designation ?? "",
     department: user.department ?? "",

     address: user.address ?? "",
     country: user.country ?? "",
     state: user.state ?? "",
     city: user.city ?? "",
     pincode: user.pincode ?? "",

     mciRegistered: user.mciRegistered ?? "no",
     mciNumber: user.mciNumber ?? "",
     mciState: user.mciState ?? "",
    });

    toast.success(data.message || "User found. Auto-filled.");

    setFormMode("create");
    setPrefillEmail(user.email);
    setViewMode("form");
    return;
   }

   // ✅ CASE 3: User NOT FOUND → EMPTY FORM
   if (data.success && data.data === null) {
    toast.success(data.message || "New user. Please fill details.");
    setEditingRegistration(null);
    setPrefillEmail(email);

    setFormMode("create");
    setViewMode("form");
    return;
   }
  } catch (error) {
   console.error("Email validation error:", error);
   toast.error("Something went wrong while validating email.");
  } finally {
   setValidatingEmail(false);
  }
 };


 // ------------- Table Columns ----------------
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
   enableSorting: false,
  },
  {
  id: "attendee",
  header: sortableHeader("Attendee Name"),
  cell: ({ row }) => {
    const prefix = row.original.prefix || "";
    const name = row.original.name || "";
    const regNum = row.original.regNum || "";

    return (
      <div className="flex flex-col leading-tight">
        {/* Prefix + Name */}
        <span className="font-semibold">
          {prefix ? `${prefix} ` : ""}{name || "N/A"}
        </span>

        {/* Reg No */}
        <span className="text-xs text-gray-500">
          {regNum || "N/A"}
        </span>
      </div>
    );
  },
},
    
    { accessorKey: "gender", header: sortableHeader("Gender") },
    
    {
      accessorKey: "email",
      header: "Contact Details",
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-gray-900">{row.original.email}</div>
          <div className="text-sm text-gray-500">{row.original.mobile}</div>
        </div>
      ),
    },
    {
  id: "department",
  header: "Department",
  cell: ({ row }) => {
    const department = row.original.department || "";

    return (
      <div className="flex flex-col leading-tight">
        <span className="font-medium">
          {department || "N/A"}
        </span>
      </div>
    );
  },
},
    
{
  id: "professionalInfo",
  header: "Designation & Affiliation",
  cell: ({ row }) => {
    const designation = row.original.designation || "";
    const affiliation = row.original.affiliation || "";

    return (
      <div className="flex flex-col leading-tight">
        {/* Designation */}
        <span className="font-medium">
          {designation || "N/A"}
        </span>

        {/* Affiliation */}
        <span className="text-xs text-gray-500">
          {affiliation || "N/A"}
        </span>
      </div>
    );
  },
},
{
  id: "mciInfo",
  header: "MCI Details",
  cell: ({ row }) => {
    const mciNumber = row.original.mciNumber || "";
    const mciState = row.original.mciState || "";

    return (
      <div className="flex flex-col leading-tight">
        {/* MCI Number */}
        <span className="font-medium">
          {mciNumber || "N/A"}
        </span>

        {/* MCI State */}
        <span className="text-xs text-gray-500">
          {mciState || "N/A"}
        </span>
      </div>
    );
  },
},

{
  id: "location",
  header: "Address",
  cell: ({ row }) => {
    const address = row.original.address || "";
    const city = row.original.city || "";
    const state = row.original.state || "";
    const country = row.original.country || "";

    const locationLine = [city, state, country]
      .filter(Boolean)
      .join(", ");

    return (
      <div className="flex flex-col leading-tight">
        {/* Address line */}
        <span className="font-medium">
          {address || "N/A"}
        </span>

        {/* City, State, Country */}
        <span className="text-xs text-gray-500">
          {locationLine || "N/A"}
        </span>
      </div>
    );
  },
},
  {
   id: "actions",
   header: "Actions",
   cell: ({ row }) => (
    <Button
     variant="outline"
     size="sm"
     onClick={() => handleEdit(row.original)}
    >
     Edit
    </Button>
   ),
   enableSorting: false,
  }
 ];

 // Loading & error
 if (isLoading) return <EntitySkeleton title="Conference Registration Data" />;
 if (error) return <div className="p-4 text-red-600">Failed to load registration data.</div>;

 // ------------- Render different views ----------------
 return (
   <div className="bg-background text-foreground">
     {/* HEADER + ACTIONS (TABLE ONLY) */}
     {viewMode === 'table' && (
       <div className="mb-4 flex flex-col md:flex-row md:justify-between md:items-center">
         <h1 className="text-2xl font-bold mb-3 md:mb-0">Spot Registrations</h1>

         <div className="flex flex-col justify-between flex-row gap-2">
           <ExportCsvButton
             endpoint={`/api/event-admin/events/${eventId}/spot-registrations`}
             fileName={`${eventName.replace(/\s+/g, '_')}_Registration`}
             transform={(res) => {
               const rows = res.data || []

               return rows.map((r: any) => ({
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

                 // ✅ Flags
                 spotRegistration: r.spotRegistration,
                 isPaid: r.isPaid,
                 regNumGenerated: r.regNumGenerated,
                 isSuspended: r.isSuspended,
                 registrationType: r.registrationType,

                 // ✅ Excel-safe IST Date
                 createdAt: formatExcelDate(r.createdAt),
                 updatedAt: formatExcelDate(r.updatedAt),
               }))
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

         <AddSpotRegistrationForm
           key={editingRegistration?.userId || 'new'}
           eventId={eventId}
           mode={formMode === 'edit' ? 'edit' : 'create'}
           defaultValues={editingRegistration ?? undefined}
           disableEmail={!!prefillEmail}
           prefillEmail={prefillEmail}
           onSuccess={async (msg?: string) => handleFormSuccess(msg)}
         />
       </div>
     )}

     {/* --------- VIEW: TABLE (default) --------- */}
     {viewMode === 'table' && (
       <div>
         <DataTable data={registrations} columns={columns} />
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

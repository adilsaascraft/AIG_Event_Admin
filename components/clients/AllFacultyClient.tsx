"use client";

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
import { OrganizerFormValues } from "@/validations/organizerSchema";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";




export default function OrganizerClient() {
 const [activeTab] = useState<"Active" | "Inactive" | "All" | "Trash">("Active");


  // ✅ Fetch organizers with SWR
  const {
    data,
    isLoading,
  } = useSWR(
    // `${process.env.NEXT_PUBLIC_API_URL}/api/organizers`,
    fetcher
  );

   // ✅ Wrap organizers in useMemo so eslint doesn't complain
      const organizers: (OrganizerFormValues & { _id: string })[] = useMemo(
        () => data?.data ?? [],
        [data]
      ); // <-- change here

  // --- UI state helpers ---
  

  // --- API actions ---
//   const handleSave = async (formData: OrganizerFormValues & { _id?: string }) => {
//     try {
//       const isEdit = Boolean(formData._id);
//       const url = isEdit
//         ? `${process.env.NEXT_PUBLIC_API_URL}/api/admin/organizers/${formData._id}`
//         : `${process.env.NEXT_PUBLIC_API_URL}/api/admin/organizers`;

//       const method = isEdit ? "PUT" : "POST";

//       const res = await fetchWithAuth(url, {
//         method,
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(formData),
//       });

//       const saved = await res.json();
//       if (!res.ok) throw new Error(saved.message || `${isEdit ? "Update" : "Create"} failed`);

//       setSheetOpen(false);
//       setEditingOrganizer(null);
//       mutate(); // refresh list from server
//     } catch (err: any) {
//       toast.error(err.message);
//     }
//   };

//   const handleDelete = async (id: string) => {
//     try {
//       const res = await fetchWithAuth(
//         `${process.env.NEXT_PUBLIC_API_URL}/api/admin/organizers/${id}`,
//         { method: "DELETE" }
//       );
//       const result = await res.json();
//       if (!res.ok) throw new Error(result.message || "Delete failed");

//       toast("Organizer has been deleted successfully!", {
//             description: getIndianFormattedDate(),
//           })
//       mutate(); // refresh list
//     } catch (err: any) {
//       toast.error(err.message);
//     }
//   };

  // --- Table columns ---
  const columns: ColumnDef<OrganizerFormValues & { _id: string }>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "regNumber",
      header: sortableHeader("Registration Number"),
    },
    {
      accessorKey: "name",
      header: sortableHeader("Name"),
    },
    {
      accessorKey: "email",
      header: sortableHeader("Email"),
    },
    { accessorKey: "mobile", header: "Mobile" },
    { accessorKey: "city", header: "City" },
    { accessorKey: "state", header: "State" },
    { accessorKey: "country", header: "Country" },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() =>(row.original)}>
            Edit
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button className="bg-sky-800 hover:bg-sky-900" size="sm">
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. It will permanently delete{" "}
                  <span className="font-semibold">{row.original.organizerName}</span>.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-red-600 hover:bg-red-700 text-white" onClick={() => (row.original._id)}>
                  Confirm
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      ),
    },
  ];

  // --- Filtered list based on tab ---
  const filteredOrganizers = useMemo(() => {
    switch (activeTab) {
      case "Active":
        return organizers.filter((o) => o.status === "Active");
      case "Inactive":
        return organizers.filter((o) => o.status === "Inactive");
      case "Trash":
        return organizers.filter((o) => o.status === "Trash");
      case "All":
      default:
        return organizers;
    }
  }, [activeTab, organizers]);

 // UI
   // ✅ Replaced plain "Loading suppliers..." with EntitySkeleton
   if (isLoading) return <EntitySkeleton title="Your Suppliers" />;
//   if (error) return <div className="p-4 text-red-600">Failed to load organizers</div>;

  return (
    <div className="bg-background text-foreground">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">All Faculty</h1>
      </div>

      {/* Table */}
      <DataTable data={filteredOrganizers} columns={columns} />
    </div>
  );
}

// helper to DRY sortable column headers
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


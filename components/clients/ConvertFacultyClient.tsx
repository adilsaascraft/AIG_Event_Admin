"use client";

import { useState, useMemo } from "react";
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
import { FacultyFormValues } from "@/validations/convertFaculty";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

// ✅ Dummy data
const dummyOrganizers: (FacultyFormValues & { _id: string })[] = [
  {
    _id: "1",
    regNo: "ABC1234",
    name: "Dr. Rakesh Sharma",
    email: "rakesh@ai-summit.com",
    mobile: "9876543210",
    city: "Hyderabad",
    state: "Telangana",
    country: "India",
  },
];

export default function OrganizerClient() {
  const [activeTab] = useState<"Active" | "Inactive" | "All" | "Trash">("Active");

  // --- Local data ---
  const organizers = useMemo(() => dummyOrganizers, []);

  // --- Table columns ---
  const columns: ColumnDef<FacultyFormValues & { _id: string }>[] = [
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
    { accessorKey: "regNo", header: sortableHeader("Registraion Number") },
    { accessorKey: "name", header: sortableHeader("Name") },
    { accessorKey: "email", header: sortableHeader("Email") },
    { accessorKey: "mobile", header: "Mobile" },
    { accessorKey: "city", header: "City" },
    { accessorKey: "state", header: "State" },
    { accessorKey: "country", header: "Country" },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button className="bg-sky-800 hover:bg-sky-900" size="sm">
                Convert to Faculty
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="bg-sky-800 rounded text-white p-2" >Please Confirm</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure ?. to change the attendee {" "}
                  <span className="font-semibold">{row.original.name} to faculty?</span>.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>No</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-sky-800 hover:bg-sky-900 text-white"
                  onClick={() => alert(`${row.original.name} changed to faculty`) }
                >
                  Yes, Change to Faculty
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
      case "Trash":
        
      case "All":
      default:
        return organizers;
    }
  }, [activeTab, organizers]);

  // --- UI ---
  return (
    <div className="bg-background text-foreground">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Convert to Faculty</h1>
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

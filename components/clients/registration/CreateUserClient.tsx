"use client";
import { ExportCsvButton } from "@/components/common/ExportCsvButton";
import { useState, useMemo } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";

import AddUserForm from "@/components/forms/registration/AddUserForm";
import { DataTable } from "@/components/DataTable";
import { UserFormValues } from "@/validations/registrationSchema";

import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";

export default function TeamClient() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingTeam, setEditingTeam] =
    useState<(UserFormValues & { _id?: string }) | null>(null);

  const { data, error, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/users`,
    fetcher
  );

  const users = useMemo(() => data?.users ?? [], [data]);

  const handleAdd = () => {
    setEditingTeam(null);
    setSheetOpen(true);
  };

  const handleEdit = (team: UserFormValues & { _id: string }) => {
    setEditingTeam(team);
    setSheetOpen(true);
  };

  // ✅ ONLY UI UPDATE (NO API CALL)
  const handleSave = async (updatedUser: any) => {
    try {
      mutate(
        (prev: any) => {
          const users = prev?.users || [];

          const exists = users.find((u: any) => u._id === updatedUser._id);

          if (exists) {
            // ✅ UPDATE
            return {
              ...prev,
              users: users.map((u: any) =>
                u._id === updatedUser._id ? updatedUser : u
              ),
            };
          }

          // ✅ CREATE
          return {
            ...prev,
            users: [updatedUser, ...users],
          };
        },
        false
      );

      setSheetOpen(false);
      setEditingTeam(null);
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    }
  };


  // Updated Columns according to new schema
  const columns: ColumnDef<UserFormValues & { _id: string }>[] = [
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
        const a = `${rowA.original.prefix || ""} ${rowA.original.name || ""}`.trim();
        const b = `${rowB.original.prefix || ""} ${rowB.original.name || ""}`.trim();
        return a.localeCompare(b);
      },
    },

    { accessorKey: "affiliation", header: sortableHeader("Affiliation") },
    { accessorKey: "email", header: sortableHeader("Email") },
    { accessorKey: "mobile", header: sortableHeader("Mobile") },
    { accessorKey: "country", header: sortableHeader("Country") },
    {
      accessorKey: "createdBy",
      header: sortableHeader("Created By"),
    },

    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEdit(row.original)}
          >
            Edit
          </Button>
        </div>
      ),
    },
  ];

  // Loading UI
  if (isLoading) return <EntitySkeleton title="Your Users" />;

  if (error)
    return <div className="text-red-600">Failed to load users data.</div>;

  return (
    <div className="bg-background text-foreground">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">
          User Created By Event Admin ({data?.count ?? 0})
        </h1>

        <div className="flex gap-2">
          {/* ✅ CSV Export */}
          <ExportCsvButton
            endpoint="/api/event-admin/users"
            fileName="All_Users"
            transform={(res) =>
              res.users.map((user: any) => ({
                Name: `${user.prefix || ""} ${user.name || ""}`.trim(),
                Email: user.email,
                Mobile: user.mobile,
                Designation: user.designation,
                Affiliation: user.affiliation,
                Address: user.address,
                Gender: user.gender,
                City: user.city,
                State: user.state,
                Country: user.country,
                Pincode: user.pincode,
                Department: user.department,
                "MCI Registered": user.mciRegistered,
                "MCI Number": user.mciNumber,
                "MCI State": user.mciState,
                Role: user.role,
                Status: user.status,
                "Created By": user.createdBy,
                "Created At": user.createdAt
                  ? new Date(user.createdAt).toLocaleString()
                  : "",
              }))
            }
          />

          {/* Existing Add Button */}
          <Button
            onClick={handleAdd}
            className="bg-sky-800 text-white hover:bg-sky-900"
          >
            + Add New User
          </Button>
        </div>
      </div>

      {/* Table */}
      <DataTable data={users} columns={columns} />

      {/* Sheet for Add/Edit */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingTeam ? "Edit User" : "Add User"}
            </h2>
          </div>

          <AddUserForm
            defaultValues={editingTeam || undefined}
            onSave={handleSave}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}

// Reusable sortable header component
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

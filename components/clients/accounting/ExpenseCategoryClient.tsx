"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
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

import AddExpenseCategoryForm from "@/components/forms/accounting/AddExpenseCategoryForm";
import { DataTable } from "@/components/DataTable";
import { ExpenseCategoryValues } from "@/validations/accountingSchema";
import { ColumnDef } from "@tanstack/react-table";

import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

// tabs
const tabs = ["Active", "Inactive", "All"] as const;

export default function ExpenseCategoryClient() {
  const [activeTab, setActiveTab] =
    useState<(typeof tabs)[number]>("All");

  const [sheetOpen, setSheetOpen] = useState(false);

  const [editingCategory, setEditingCategory] = useState<
    (ExpenseCategoryValues & { _id?: string }) | null
  >(null);

  // ✅ Fetch Expense Categories
  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/expense-categories/active`,
    fetcher
  );

  const categories: (ExpenseCategoryValues & { _id: string })[] =
    useMemo(() => data?.data ?? [], [data]);

  // --- UI handlers ---
  const handleAdd = () => {
    setEditingCategory(null);
    setSheetOpen(true);
  };

  const handleEdit = (category: ExpenseCategoryValues & { _id: string }) => {
    setEditingCategory(category);
    setSheetOpen(true);
  };

  // --- API actions ---
  const handleSave = async (
    formData: ExpenseCategoryValues & { _id?: string }
  ) => {
    try {
      const isEdit = Boolean(formData._id);

      const url = isEdit
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/expense-categories/${formData._id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/expense-categories`;

      const method = isEdit ? "PUT" : "POST";

      const body = isEdit
        ? formData
        : { ...formData, status: "Active" };

      const res = await fetchWithAuth(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const saved = await res.json();

      if (!res.ok) {
        throw new Error(
          saved.message || `${isEdit ? "Update" : "Create"} failed`
        );
      }

      setSheetOpen(false);
      setEditingCategory(null);
      mutate();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/expense-categories/${id}`,
        { method: "DELETE" }
      );

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Delete failed");
      }

      toast.warning("Expense category deleted successfully!", {
        description: getIndianFormattedDate(),
      });

      mutate();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  // --- Table columns ---
  const columns: ColumnDef<
    ExpenseCategoryValues & { _id: string }
  >[] = [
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
          onCheckedChange={(value) =>
            row.toggleSelected(!!value)
          }
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "expenseCategoryName",
      header: sortableHeader("Expense Category"),
    },
    {
      accessorKey: "status",
      header: sortableHeader("Status"),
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
                  This will delete{" "}
                  <span className="font-semibold">
                    {row.original.expenseCategoryName}
                  </span>
                  .
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-red-600 hover:bg-red-700 text-white"
                  onClick={() => handleDelete(row.original._id)}
                >
                  Confirm
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      ),
    },
  ];

  // --- Filtering ---
  const filteredCategories = useMemo(() => {
    switch (activeTab) {
      case "Active":
        return categories.filter((c) => c.status === "Active");
      case "Inactive":
        return categories.filter((c) => c.status === "Inactive");
      default:
        return categories;
    }
  }, [activeTab, categories]);

  // --- UI states ---
  if (isLoading) return <EntitySkeleton title="Expense Categories" />;

  return (
    <div className="bg-background text-foreground">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">
          Expense Categories
        </h1>

        <Button
          onClick={handleAdd}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Add Expense Category
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 mb-4 text-sm text-gray-600 border-b">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2 border-b-2 ${
              tab === activeTab
                ? "border-[#035D8A] text-[#035D8A] font-semibold"
                : "border-transparent hover:text-black"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Table */}
      <DataTable data={filteredCategories} columns={columns} />

      {/* Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingCategory
                ? "Edit Expense Category"
                : "Add Expense Category"}
            </h2>
          </div>

          <AddExpenseCategoryForm
            defaultValues={editingCategory || undefined}
            onSave={handleSave}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}

// sortable header helper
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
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

import AddExpenseHeadForm from "@/components/forms/accounting/AddExpenseHeadForm";
import { DataTable } from "@/components/DataTable";
import { ExpenseHeadValues } from "@/validations/accountingSchema";
import { ColumnDef } from "@tanstack/react-table";

import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

// tabs
const tabs = ["Active", "Inactive", "All"] as const;

export default function ExpenseHeadClient() {
  const [activeTab, setActiveTab] =
    useState<(typeof tabs)[number]>("All");

  const [sheetOpen, setSheetOpen] = useState(false);

  const [editingItem, setEditingItem] = useState<
    (ExpenseHeadValues & { _id?: string }) | null
  >(null);

  // ✅ Fetch Expense Heads
  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/expense-heads`,
    fetcher
  );

  // ✅ Normalize API response
  const expenseHeads = useMemo(() => {
    return (data?.data ?? []).map((item: any) => ({
      ...item,
      expenseCategoryName:
        item.expenseCategoryId?.expenseCategoryName,
      expenseCategoryId: item.expenseCategoryId?._id,
    }));
  }, [data]);

  // --- UI handlers ---
  const handleAdd = () => {
    setEditingItem(null);
    setSheetOpen(true);
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setSheetOpen(true);
  };

  // --- API actions ---
  const handleSave = async (
    formData: ExpenseHeadValues & { _id?: string }
  ) => {
    try {
      const isEdit = Boolean(formData._id);

      const url = isEdit
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/expense-heads/${formData._id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/expense-heads`;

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
      setEditingItem(null);
      mutate();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/expense-heads/${id}`,
        { method: "DELETE" }
      );

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Delete failed");
      }

      toast.warning("Expense head deleted successfully!", {
        description: getIndianFormattedDate(),
      });

      mutate();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  // --- Table columns ---
  const columns: ColumnDef<any>[] = [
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
    },

    {
      accessorKey: "expenseCategoryName",
      header: sortableHeader("Expense Category"),
    },

    {
      accessorKey: "name",
      header: sortableHeader("Expense Head"),
    },

    {
      accessorKey: "amount",
      header: sortableHeader("Amount Per Unit (Without GST)"),
    },

    {
      accessorKey: "unit",
      header: sortableHeader("Unit Quantity"),
    },
    {
      accessorKey: "unitType",
      header: sortableHeader("Unit Type"),
    },
    {
      accessorKey: "gstTax",
      header: sortableHeader("GST Percentage (%) "),
    },
    {
      accessorKey: "gstAmount",
      header: sortableHeader("GST Amount "),
    },

    {
      accessorKey: "amountwithGst",
      header: sortableHeader("Total Amount (With GST)"),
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
                    {row.original.name}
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
  const filteredData = useMemo(() => {
    switch (activeTab) {
      case "Active":
        return expenseHeads.filter((c: { status: string; }) => c.status === "Active");
      case "Inactive":
        return expenseHeads.filter((c: { status: string; }) => c.status === "Inactive");
      default:
        return expenseHeads;
    }
  }, [activeTab, expenseHeads]);

  // --- UI states ---
  if (isLoading) return <EntitySkeleton title="Expense Heads" />;

  return (
    <div className="bg-background text-foreground">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">
          Expense Heads
        </h1>

        <Button
          onClick={handleAdd}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Add Expense Head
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
      <DataTable data={filteredData} columns={columns} />

      {/* Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingItem
                ? "Edit Expense Head"
                : "Add Expense Head"}
            </h2>
          </div>

          <AddExpenseHeadForm
            defaultValues={editingItem || undefined}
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
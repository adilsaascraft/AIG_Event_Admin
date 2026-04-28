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

import AddExpenseRecordForm from "@/components/forms/accounting/AccExpenseRecordForm";
import { DataTable } from "@/components/DataTable";
import { RecordExpenseValues } from "@/validations/accountingSchema";
import { ColumnDef } from "@tanstack/react-table";

import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { fetchClient } from "@/lib/fetchClient";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

export default function ExpenseRecordClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false);

  const [editingItem, setEditingItem] = useState<
    (RecordExpenseValues & { _id?: string }) | null
  >(null);

  // ✅ Fetch (event-based)
  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/expenses`,
    fetcher
  );

  const expenses: (RecordExpenseValues & { _id: string })[] =
    useMemo(() => data?.data ?? [], [data]);

  // --- UI handlers ---
  const handleAdd = () => {
    setEditingItem(null);
    setSheetOpen(true);
  };

  const handleEdit = (item: RecordExpenseValues & { _id: string }) => {
    setEditingItem(item);
    setSheetOpen(true);
  };

  // --- Delete ---
  const handleDelete = async (id: string) => {
    try {
      const res = await fetchClient(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/expenses/${id}`,
        { method: "DELETE" }
      );

      const result = await res.json();

      if (!res.ok) throw new Error(result.message || "Delete failed");

      toast.warning("Expense deleted successfully!", {
        description: getIndianFormattedDate(),
      });

      mutate();
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌");
    }
  };

  // --- Save ---
  const handleSave = async () => {
    setSheetOpen(false);
    setEditingItem(null);
    await mutate();
  };

  // --- Table columns ---
  const columns: ColumnDef<RecordExpenseValues & { _id: string }>[] = [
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
      accessorKey: "companyName",
      header: sortableHeader("Company Name"),
    },
    {
      accessorKey: "contactPersonName",
      header: "Contact Person Name",
    },
    {
      accessorKey: "contactPersonMobile",
      header: "Contact Person Mobile",
    },
    {
      accessorKey: "contactPersonEmail",
      header: "Contact Person Email",
    },
    {
      accessorKey: "invoiceNumber",
      header: "Invoice Number",
    },
    // 📅 Date
  {
   accessorKey: "dateTime",
   header: "Date & Time",
   cell: ({ row }) => {
    const value = row.original.dateTime;
    return value
     ? getIndianFormattedDate(new Date(value))
     : "Invalid Date";
   },
  },
    {
      accessorKey: "amount",
      header: "Amount",
      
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
                    {row.original.companyName}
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

  // --- UI states ---
  if (isLoading) return <EntitySkeleton title="Record Expenses" />;
  if (error)
    return (
      <div className="p-4 text-red-600">
        Failed to load expenses
      </div>
    );

  return (
    <div className="bg-background text-foreground">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">
          Expenses Record
        </h1>

        <Button
          onClick={handleAdd}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Add Expense Record
        </Button>
      </div>

      {/* Table */}
      <DataTable data={expenses} columns={columns} />

      {/* Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingItem ? "Edit Expense" : "Add Expense"}
            </h2>
          </div>

          <AddExpenseRecordForm
            defaultValues={editingItem || undefined}
            onSave={handleSave}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}

// helper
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
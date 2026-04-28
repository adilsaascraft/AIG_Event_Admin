"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
import { ColumnDef } from "@tanstack/react-table";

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

import AddReviewerForm from "@/components/forms/abstract/AddReviewerForm";
import { ReviewerValues } from "@/validations/abstractSchema";
import { DataTable } from "@/components/DataTable";

import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Eye,
} from "lucide-react";

import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import { fetchClient } from "@/lib/fetchClient";
import EntitySkeleton from "../../EntitySkeleton";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

/* ---------------- Tabs ---------------- */
const tabs = ["Active", "Inactive", "All"] as const;

export default function ReviewerClient({ eventId }: { eventId: string }) {
  const [activeTab, setActiveTab] =
    useState<(typeof tabs)[number]>("Active");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingReviewer, setEditingReviewer] =
    useState<ReviewerValues & { _id?: string } | null>(null);

  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/reviewers`,
    fetcher
  );

  const reviewers: any[] = useMemo(
    () => data?.data ?? [],
    [data]
  );

  /* ---------------- Actions ---------------- */
  const handleAdd = () => {
    setEditingReviewer(null);
    setSheetOpen(true);
  };

  const handleEdit = (reviewer: any) => {
    setEditingReviewer(reviewer);
    setSheetOpen(true);
  };

  const handleFormSaved = async () => {
    setSheetOpen(false);
    setEditingReviewer(null);
    await mutate();
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetchClient(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/reviewers/${id}`,
        { method: "DELETE" }
      );

      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      toast.success("Reviewer deleted successfully", {
        description: getIndianFormattedDate(),
      });

      await mutate();
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  /* ---------------- Dynamic Category Labels ---------------- */
  const categoryLabels = useMemo(() => {
    const set = new Set<string>();

    reviewers.forEach((reviewer) => {
      reviewer.categories?.forEach((c: any) => {
        if (c.categoryId?.categoryLabel) {
          set.add(c.categoryId.categoryLabel);
        }
      });
    });

    return Array.from(set);
  }, [reviewers]);

  /* ---------------- Dynamic Category Columns ---------------- */
  const categoryColumns: ColumnDef<any>[] = useMemo(() => {
    return categoryLabels.map((label) => ({
      id: `category-${label}`,
      header: label,
      cell: ({ row }) => {
        const match = row.original.categories?.find(
          (c: any) => c.categoryId?.categoryLabel === label
        );

        return (
          <span className="text-sm font-medium">
            {match?.selectedOption ?? "—"}
          </span>
        );
      },
    }));
  }, [categoryLabels]);

  /* ---------------- Table Columns ---------------- */
  const columns: ColumnDef<any>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(v) =>
            table.toggleAllPageRowsSelected(!!v)
          }
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
        />
      ),
    },

    {
      accessorKey: "reviewerName",
      header: sortableHeader("Reviewer Name"),
      cell: ({ row }) => (
        <span className="font-medium">
          {row.original.reviewerName}
        </span>
      ),
    },

    {
      accessorKey: "email",
      header: sortableHeader("Email"),
      cell: ({ row }) => (
        <span className="font-medium">
          {row.original.email}
        </span>
      ),
    },

    ...categoryColumns,

    {
      accessorKey: "status",
      header: sortableHeader("Status"),
      cell: ({ row }) => {
        const s = row.original.status;
        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              s === "Active"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {s}
          </span>
        );
      },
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
              <Button size="sm" className="bg-red-700 text-white">
                Delete
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Delete Reviewer?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={() =>
                    handleDelete(row.original._id)
                  }
                  className="bg-red-700 text-white"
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

  /* ---------------- Filtering ---------------- */
  const filtered = useMemo(() => {
    switch (activeTab) {
      case "Active":
        return reviewers.filter((x) => x.status === "Active");
      case "Inactive":
        return reviewers.filter((x) => x.status === "Inactive");
      default:
        return reviewers;
    }
  }, [reviewers, activeTab]);

  if (isLoading) return <EntitySkeleton title="Reviewers" />;

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between mb-4">
        <h1 className="text-xl font-bold">All Reviewers</h1>
        <Button onClick={handleAdd} className="bg-sky-800 hover:bg-sky-900 text-white">
          + Add Reviewer
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 mb-4 border-b pb-2">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={
              activeTab === t
                ? "text-sky-800 border-b-2 border-sky-800 font-semibold"
                : ""
            }
          >
            {t}
          </button>
        ))}
      </div>

      {/* Table */}
      <DataTable data={filtered} columns={columns} />

      {/* Drawer Form */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-[550px]">
          <div className="p-4 border-b font-semibold text-lg">
            {editingReviewer ? "Edit Reviewer" : "Add Reviewer"}
          </div>

          <AddReviewerForm
            eventId={eventId}
            defaultValues={editingReviewer || undefined}
            onSave={handleFormSaved}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}

/* ---------------- Sortable Header Helper ---------------- */
function sortableHeader(label: string) {
  const HeaderComponent = ({ column }: any) => {
    const sorted = column.getIsSorted();
    return (
      <Button
        variant="ghost"
        onClick={() =>
          column.toggleSorting(sorted === "asc")
        }
      >
        {label}
        {sorted === "asc" && (
          <ArrowUp className="h-4 w-4 ml-2" />
        )}
        {sorted === "desc" && (
          <ArrowDown className="h-4 w-4 ml-2" />
        )}
        {!sorted && (
          <ArrowUpDown className="h-4 w-4 ml-2" />
        )}
      </Button>
    );
  };

  HeaderComponent.displayName = `SortableHeader(${label})`;
  return HeaderComponent;
}

"use client"

import { useState, useMemo } from "react"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Checkbox } from "@/components/ui/checkbox"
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
} from "@/components/ui/alert-dialog"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

import AddAbstractCategoryForm from "@/components/forms/abstract/AddAbstractCategoryForm"
import { DataTable } from "@/components/DataTable"

import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"
import { toast } from "sonner"
import { fetchClient } from "@/lib/fetchClient"
import { fetcher } from "@/lib/fetcher"
import EntitySkeleton from "@/components/EntitySkeleton"
import { getIndianFormattedDate } from "@/lib/formatIndianDate"
import { AbstractCategoryValues } from "@/validations/abstractSchema"

/* =====================================================
   ✅ TABLE ROW TYPE (API SHAPE)
===================================================== */
type AbstractCategoryTableRow = {
  _id: string
  eventId: string
  categoryLabel: string
  categoryOptions: string[]
  status: "Active" | "Inactive"
}

/* =====================================================
   ✅ TABLE → FORM MAPPER (🔥 CRITICAL FIX)
===================================================== */
function mapTableRowToFormDefaults(
  row: AbstractCategoryTableRow
): Partial<AbstractCategoryValues & { _id: string }> {
  return {
    _id: row._id,
    eventId: row.eventId,
    categoryLabel: row.categoryLabel,
    status: row.status,
    categoryOptions: row.categoryOptions.map((opt) => ({
      value: opt,
    })),
  }
}

export default function AbstractCategoryClient({
  eventId,
}: {
  eventId: string
}) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingCategory, setEditingCategory] =
    useState<AbstractCategoryTableRow | null>(null)

  /* ================= FETCH ================= */
  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/abstract-categories`,
    fetcher
  )

  /* ================= NORMALIZE API DATA ================= */
  const categories: AbstractCategoryTableRow[] = useMemo(() => {
    if (!data?.data) return []

    return data.data.map((item: any) => ({
      _id: item._id,
      eventId: item.eventId,
      categoryLabel: item.categoryLabel,
      categoryOptions: item.categoryOptions ?? [],
      status: item.status,
    }))
  }, [data])

  /* ================= ACTIONS ================= */
  const handleAdd = () => {
    setEditingCategory(null)
    setSheetOpen(true)
  }

  const handleEdit = (category: AbstractCategoryTableRow) => {
    setEditingCategory(category)
    setSheetOpen(true)
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await fetchClient(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/abstract-categories/${id}`,
        { method: "DELETE" }
      )

      const result = await res.json()
      if (!res.ok) throw new Error(result.message || "Delete failed")

      toast.warning("Abstract category deleted successfully!", {
        description: getIndianFormattedDate(),
      })

      mutate()
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌")
    }
  }

  const handleSave = async () => {
    setSheetOpen(false)
    setEditingCategory(null)
    await mutate()
  }

  /* =====================================================
     🔥 TABLE COLUMNS
  ===================================================== */
  const columns: ColumnDef<AbstractCategoryTableRow>[] = [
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
          onCheckedChange={(value) => row.toggleSelected(!!value)}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },

    {
      accessorKey: "categoryLabel",
      header: sortableHeader("Category Label"),
      cell: ({ row }) => (
        <span className="font-medium">{row.original.categoryLabel}</span>
      ),
    },

    {
      id: "categoryOptions",
      header: "Category Dropdown Options",
      cell: ({ row }) => {
        const options = row.original.categoryOptions

        if (!options.length) {
          return <span className="text-muted-foreground">—</span>
        }

        return (
          <Accordion type="single" collapsible>
            <AccordionItem value="options">
              <AccordionTrigger className="py-0 text-sm">
                {options.length} Option{options.length > 1 ? "s" : ""}
              </AccordionTrigger>

              <AccordionContent>
                <div className="flex flex-wrap gap-2 mt-2">
                  {options.map((opt, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800 border"
                    >
                      {opt}
                    </span>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )
      },
    },

    {
      accessorKey: "status",
      header: sortableHeader("Status"),
      cell: ({ row }) => {
        const isActive = row.original.status === "Active"
        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              isActive
                ? "text-green-800 bg-green-100"
                : "text-red-800 bg-red-100"
            }`}
          >
            {row.original.status}
          </span>
        )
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
              <Button className="bg-sky-800 hover:bg-sky-900" size="sm">
                Delete
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete{" "}
                  <span className="font-semibold">
                    {row.original.categoryLabel}
                  </span>.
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
  ]

  if (isLoading) return <EntitySkeleton title="Abstract Categories" />
  if (error)
    return <div className="p-4 text-red-600">Failed to load categories</div>

  return (
    <div className="bg-background text-foreground">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Abstract Categories</h1>

        <Button
          onClick={handleAdd}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Add Abstract Category
        </Button>
      </div>

      <DataTable data={categories} columns={columns} />

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingCategory
                ? "Edit Abstract Category"
                : "Add Abstract Category"}
            </h2>
          </div>

          <AddAbstractCategoryForm
            eventId={eventId}
            defaultValues={
              editingCategory
                ? mapTableRowToFormDefaults(editingCategory)
                : undefined
            }
            onSave={handleSave}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}

/* =====================================================
   SORTABLE HEADER
===================================================== */
function sortableHeader(label: string) {
  const HeaderComponent = ({ column }: any) => {
    const sorted = column.getIsSorted()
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
    )
  }
  HeaderComponent.displayName = `SortableHeader(${label})`
  return HeaderComponent
}

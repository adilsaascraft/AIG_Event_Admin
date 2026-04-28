"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";

import {
 Dialog,
 DialogContent,
 DialogHeader,
 DialogTitle,
 DialogTrigger,
} from "@/components/ui/dialog";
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

import AddIncomeForm from "@/components/forms/accounting/AddIncomeForm";
import { DataTable } from "@/components/DataTable";
import { ColumnDef } from "@tanstack/react-table";

import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { fetchClient } from "@/lib/fetchClient";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import ProposalLetterButton from "@/components/ProposalLetterButton";

// ✅ place here (top of file, after imports)

function ViewNoteDialog({ note }: { note: string }) {
 return (
  <Dialog>
   <DialogTrigger asChild>
    <Button size="sm" variant="outline">
     View
    </Button>
   </DialogTrigger>

   <DialogContent className="max-w-lg max-h-[80vh] flex flex-col">
    <DialogHeader>
     <DialogTitle>Note</DialogTitle>
    </DialogHeader>

    {/* ✅ Scrollable content */}
    <div className="flex-1 overflow-y-auto overflow-x-hidden text-sm whitespace-pre-wrap break-words pr-2">
     {note}
    </div>
   </DialogContent>
  </Dialog>
 );
}

export default function RecordIncomeClient({ eventId }: { eventId: string }) {
 const [sheetOpen, setSheetOpen] = useState(false);
 const [editingItem, setEditingItem] = useState<any | null>(null);
 const [loadingRowId, setLoadingRowId] = useState<string | null>(null);
 // ✅ Correct API
 const { data, isLoading, error, mutate } = useSWR(
  `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/income`,
  fetcher
 );

 const incomeData = useMemo(() => data?.data ?? [], [data]);

 // ================= HANDLERS =================
 const handleAdd = () => {
  setEditingItem(null);
  setSheetOpen(true);
 };

 const handleEdit = (item: any) => {
  setEditingItem(item);
  setSheetOpen(true);
 };

 const handleDelete = async (id: string) => {
  try {
   const res = await fetchClient(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/income/${id}`,
    { method: "DELETE" }
   );

   const result = await res.json();
   if (!res.ok) throw new Error(result.message);

   toast.warning("Income deleted successfully!", {
    description: getIndianFormattedDate(),
   });

   mutate();
  } catch (err: any) {
   toast.error(err.message || "Something went wrong ❌");
  }
 };

 const handleSave = async () => {
  setSheetOpen(false);
  setEditingItem(null);
  await mutate();
 };





 // ================= TABLE =================
 const columns: ColumnDef<any>[] = [
  {
   id: "select",
   header: ({ table }) => (
    <Checkbox
     checked={table.getIsAllPageRowsSelected()}
     onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
    />
   ),
   cell: ({ row }) => (
    <Checkbox
     checked={row.getIsSelected()}
     onCheckedChange={(v) => row.toggleSelected(!!v)}
    />
   ),
  },

  // 👤 Sponsor Info (stacked)
  {
   id: "sponsor",
   header: sortableHeader("Sponsor Details"),
   cell: ({ row }) => {
    const s = row.original.sponsorId;

    return (
     <div className="flex flex-col">
      <span className="font-semibold">{s?.sponsorName}</span>
      <span className="text-xs text-gray-600">
       {s?.contactPersonName}
      </span>
      <span className="text-xs text-gray-500">{s?.email}</span>
      <span className="text-xs text-gray-500">{s?.mobile}</span>
     </div>
    );
   },
  },
  {
   accessorKey: "purposedAmount",
   header: sortableHeader("Purposed Amount"),

  },

  {
   accessorKey: "receivedAmount",
   header: sortableHeader("Received Amount"),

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
   accessorKey: "note",
   header: "Note",
   cell: ({ row }) => {
    const note = row.original.note;

    if (!note) return <span className="text-gray-400">—</span>;

    return (
     <ViewNoteDialog note={note} />
    );
   },
  },

 // Puposal  Letter download .docx file
 {
  id: "proposal",
  header: "Proposal Letter",
  cell: ({ row }) => (
    <ProposalLetterButton row={row.original} />
  ),
},


  // ⚙️ Actions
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
       <Button size="sm" className="bg-sky-800 hover:bg-sky-900 text-white">
        Delete
       </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
       <AlertDialogHeader>
        <AlertDialogTitle>Delete Income?</AlertDialogTitle>
        <AlertDialogDescription>
         This will delete UTR{" "}
         <span className="font-semibold">
          {row.original.utrNumber}
         </span>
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

 // ================= UI =================
 if (isLoading) return <EntitySkeleton title="Income Records" />;
 if (error)
  return <div className="p-4 text-red-600">Failed to load income</div>;

 return (
  <div className="bg-background text-foreground">

   {/* HEADER */}
   <div className="flex justify-between items-center mb-4">
    <h1 className="text-2xl font-bold">Incomes</h1>

    <Button
     onClick={handleAdd}
     className="bg-sky-800 text-white hover:bg-sky-900"
    >
     + Add Income
    </Button>
   </div>

   {/* TABLE */}
   <DataTable data={incomeData} columns={columns} />

   {/* SHEET */}
   <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
    <SheetContent side="right" className="w-[500px] sm:w-[600px]">
     <div className="p-4 border-b">
      <h2 className="text-xl font-semibold">
       {editingItem ? "Edit Income" : "Add Income"}
      </h2>
     </div>

     <AddIncomeForm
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
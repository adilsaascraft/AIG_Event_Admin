'use client'

import { useState, useMemo } from 'react'
import useSWR from 'swr'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent } from '@/components/ui/sheet'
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
} from '@/components/ui/alert-dialog'

import AddExpenseNoteForm from '@/components/forms/accounting/AddExpenseNoteForm'
import { NoteFormValues } from '@/validations/accountingSchema'
import { toast } from 'sonner'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { fetcher } from '@/lib/fetcher'
import EntitySkeleton from "@/components/EntitySkeleton"
import { getIndianFormattedDate } from '@/lib/formatIndianDate'

/* ================= CARD COMPONENT ================= */

function NoteCard({
 note,
 onEdit,
 onDelete,
}: {
 note: any
 onEdit: () => void
 onDelete: () => void
}) {
 return (
  <div className="border rounded-xl shadow-sm bg-white p-4 space-y-4">

   {/* Terms */}
   <div>
    <h3 className="font-semibold text-sky-800 mb-2">
     Terms & Conditions
    </h3>
    <div
     className="max-h-[200px] overflow-y-auto text-sm leading-relaxed pr-2 custom-scroll"
     dangerouslySetInnerHTML={{ __html: note.termAndCondition }}
    />
   </div>

   {/* Note */}
   <div>
    <h3 className="font-semibold text-sky-800 mb-2">
     Note
    </h3>
    <div
     className="max-h-[150px] overflow-y-auto text-sm leading-relaxed pr-2 custom-scroll"
     dangerouslySetInnerHTML={{ __html: note.note }}
    />
   </div>

   {/* Bank Details */}
   <div>
    <h3 className="font-semibold text-sky-800 mb-2">
     Bank Details
    </h3>
    <div
     className="max-h-[150px] overflow-y-auto text-sm leading-relaxed pr-2 custom-scroll"
     dangerouslySetInnerHTML={{ __html: note.bankDetail }}
    />
   </div>

   {/* Actions */}
   <div className="flex justify-end gap-2 pt-2">
    <Button size="sm" variant="outline" onClick={onEdit}>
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
       <AlertDialogTitle>Are you sure?</AlertDialogTitle>
       <AlertDialogDescription>
        This will delete this note.
       </AlertDialogDescription>
      </AlertDialogHeader>

      <AlertDialogFooter>
       <AlertDialogCancel>Cancel</AlertDialogCancel>
       <AlertDialogAction
        className="bg-red-600 hover:bg-red-700 text-white"
        onClick={onDelete}
       >
        Confirm
       </AlertDialogAction>
      </AlertDialogFooter>
     </AlertDialogContent>
    </AlertDialog>
   </div>
  </div>
 )
}

/* ================= MAIN COMPONENT ================= */

export default function NoteClient() {
 const [sheetOpen, setSheetOpen] = useState(false)
 const [editingNote, setEditingNote] = useState<
  (NoteFormValues & { _id?: string }) | null
 >(null)

 const { data, isLoading, mutate } = useSWR(
  `${process.env.NEXT_PUBLIC_API_URL}/api/note`,
  fetcher,
 )

 const notes: (NoteFormValues & { _id: string })[] = useMemo(() => {
  if (!data?.data) return []
  return Array.isArray(data.data) ? data.data : [data.data]
 }, [data])

 /* ================= ACTIONS ================= */

 const handleAdd = () => {
  setEditingNote(null)
  setSheetOpen(true)
 }

 const handleEdit = (note: NoteFormValues & { _id: string }) => {
  setEditingNote(note)
  setSheetOpen(true)
 }

 const handleSave = async (formData: NoteFormValues & { _id?: string }) => {
  try {
   const isEdit = Boolean(formData._id)

   const url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/note`
   const method = isEdit ? 'PUT' : 'POST'

   const res = await fetchWithAuth(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
   })

   const saved = await res.json()
   if (!res.ok)
    throw new Error(saved.message || `${isEdit ? 'Update' : 'Create'} failed`)

   setSheetOpen(false)
   setEditingNote(null)
   mutate()
  } catch (err: any) {
   toast.error(err.message)
  }
 }

 const handleDelete = async (id: string) => {
  try {
   const res = await fetchWithAuth(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/note`,
    { method: 'DELETE' },
   )

   const result = await res.json()
   if (!res.ok) throw new Error(result.message || 'Delete failed')

   toast.warning('Deleted successfully!', {
    description: getIndianFormattedDate(),
   })

   mutate()
  } catch (err: any) {
   toast.error(err.message)
  }
 }

 /* ================= UI ================= */

 if (isLoading) return <EntitySkeleton title="Notes" />

 return (
  <div className="bg-background text-foreground">

   {/* Header */}
   <div className="flex justify-between items-center mb-4">
    <h1 className="text-[clamp(1.25rem,2vw,2.25rem)] font-bold text-sky-800">
     Expenses Report Note
    </h1>
    <Button
     onClick={handleAdd}
     className="bg-sky-800 text-white hover:bg-sky-900"
    >
     + Add Note
    </Button>
   </div>

   {/* Cards */}
   <div className="flex justify-center">
    <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-4">
     {notes.map((note) => (
      <NoteCard
       key={note._id}
       note={note}
       onEdit={() => handleEdit(note)}
       onDelete={() => handleDelete(note._id)}
      />
     ))}
    </div>
   </div>

   {/* Sheet */}
   <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
    <SheetContent side="right" className="w-[500px] sm:w-[600px]">
     <div className="p-4 border-b">
      <h2 className="text-xl font-semibold">
       {editingNote ? 'Edit Note' : 'Add Note'}
      </h2>
     </div>

     <AddExpenseNoteForm
      defaultValues={editingNote || undefined}
      onSave={handleSave}
     />
    </SheetContent>
   </Sheet>
  </div>
 )
}
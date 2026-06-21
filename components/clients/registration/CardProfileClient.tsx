'use client'

import { useState, useMemo } from 'react'
import useSWR from 'swr'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Checkbox } from '@/components/ui/checkbox'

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

import AddCardProfileForm from '@/components/forms/registration/AddCardProfileForm'
import { DataTable } from '@/components/DataTable'
import { CardProfileValues } from '@/validations/registrationSchema'

import { ColumnDef } from '@tanstack/react-table'
import { ArrowUpDown, ArrowUp, ArrowDown, Info } from 'lucide-react'
import { toast } from 'sonner'
import { fetchClient } from '@/lib/fetchClient'
import { fetcher } from '@/lib/fetcher'
import EntitySkeleton from '@/components/EntitySkeleton'
import { getIndianFormattedDate } from '@/lib/formatIndianDate'

export default function CardProfileClient({
  isRegistrationModule = true,
}: {
  isRegistrationModule?: boolean
}) {
  const [sheetOpen, setSheetOpen] = useState(false)

  const [editingProfile, setEditingProfile] = useState<
    (CardProfileValues & { _id?: string }) | null
  >(null)

  // ✅ Fetch Card Profiles
  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/card-profiles`,
    fetcher,
  )

  const profiles: (CardProfileValues & {
    _id: string
    isRegistrationModule: boolean
  })[] = useMemo(() => {
    const raw = data?.data ?? []

    return [...raw].sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )
  }, [data])

  // ================= ADD / EDIT =================
  const handleAdd = () => {
    setEditingProfile(null)
    setSheetOpen(true)
  }

  const handleEdit = (profile: CardProfileValues & { _id: string }) => {
    setEditingProfile(profile)
    setSheetOpen(true)
  }

  // ================= DELETE =================
  const handleDelete = async (id: string) => {
    try {
      const res = await fetchClient(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/card-profiles/${id}`,
        { method: 'DELETE' },
      )

      const result = await res.json()
      if (!res.ok) throw new Error(result.message || 'Delete failed')

      toast.warning('Card profile deleted successfully!', {
        description: getIndianFormattedDate(),
      })

      mutate()
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong ❌')
    }
  }

  // ================= SAVE =================
  const handleSave = async () => {
    setSheetOpen(false)
    setEditingProfile(null)
    await mutate()
  }

  const ActionsCell: ColumnDef<
    CardProfileValues & { _id: string; isRegistrationModule?: boolean }
  > = {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => {
      const protectedProfiles = ['Delegate', 'Accompany']

      const isProtectedProfile = protectedProfiles.includes(
        row.original.CardProfileName,
      )

      // ===============================
      // DELEGATE PROTECTED UI
      // ===============================
      if (isProtectedProfile) {
        return (
          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-amber-700 w-fit">
            <Info className="h-4 w-4" />

            <span className="text-xs font-medium">
              {row.original.CardProfileName} can not be deleted
            </span>
          </div>
        )
      }

      // ===============================
      // NORMAL ACTIONS
      // ===============================
      return (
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
              <Button
                size="sm"
                className="bg-sky-800 hover:bg-sky-900"
                disabled={isProtectedProfile}
              >
                Delete
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>

                <AlertDialogDescription>
                  This will permanently delete{' '}
                  <span className="font-semibold">
                    {row.original.CardProfileName}
                  </span>
                  .
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>

                <AlertDialogAction
                  className="bg-red-700 hover:bg-red-800 text-white"
                  onClick={() => handleDelete(row.original._id)}
                >
                  Confirm
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )
    },
  }

  // ================= TABLE =================
  const columns: ColumnDef<
    CardProfileValues & { _id: string; isRegistrationModule?: boolean }
  >[] = [
    {
      id: 'select',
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
    },

    // ✅ Card Profile Name
    {
      accessorKey: 'CardProfileName',
      header: sortableHeader('Card Profile Name'),
      cell: ({ row }) => (
        <span className="font-semibold text-sky-800">
          {row.original.CardProfileName}
        </span>
      ),
    },

    // ✅ Status
    {
      accessorKey: 'status',
      header: sortableHeader('Status'),
      cell: ({ row }) => {
        const type = row.original.status
        const isActive = type === 'Active'

        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${
              isActive
                ? 'bg-green-100 text-green-700 border-green-200'
                : 'bg-red-100 text-red-700 border-red-200'
            }`}
          >
            {isActive ? 'Active' : 'Inactive'}
          </span>
        )
      },
    },

    // ✅ Actions
    ...(isRegistrationModule ? [{ ...ActionsCell }] : []),
  ]

  // ================= UI =================
  if (isLoading) return <EntitySkeleton title="Card Profiles" />
  if (error)
    return <div className="p-4 text-red-600">Failed to load card profiles</div>

  return (
    <div className="bg-background text-foreground">
      {/* HEADER */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">Badge Card Profiles</h1>
      {isRegistrationModule && (

          <Button
            onClick={handleAdd}
            className="bg-sky-800 text-white hover:bg-sky-900"
          >
            + Add Badge Card Profile
          </Button>
          )}
        </div>

      {/* TABLE */}
      <DataTable data={profiles} columns={columns} />

      {/* SHEET */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingProfile
                ? 'Edit Badge Card Profile'
                : 'Add Badge Card Profile'}
            </h2>
          </div>

          <AddCardProfileForm
            defaultValues={editingProfile || undefined}
            onSave={handleSave}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}

// ================= SORT HELPER =================
function sortableHeader(label: string) {
  const HeaderComponent = ({ column }: any) => {
    const sorted = column.getIsSorted()

    return (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(sorted === 'asc')}
      >
        {label}
        {sorted === 'asc' && <ArrowUp className="h-4 w-4 ml-2" />}
        {sorted === 'desc' && <ArrowDown className="h-4 w-4 ml-2" />}
        {!sorted && <ArrowUpDown className="h-4 w-4 ml-2" />}
      </Button>
    )
  }

  HeaderComponent.displayName = `SortableHeader(${label})`
  return HeaderComponent
}

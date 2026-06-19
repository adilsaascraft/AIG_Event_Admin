'use client'

import { useState, useMemo } from 'react'
import useSWR from 'swr'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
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
import AddLoginKeyForm from '@/components/forms/onsite/AddLoginKeyForm'
import { DataTable } from '@/components/DataTable'
import { LoginFormValues } from '@/validations/onsiteSchema'
import { ColumnDef } from '@tanstack/react-table'
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'
import { toast } from 'sonner'
import { fetchClient } from '@/lib/fetchClient'
import { fetcher } from '@/lib/fetcher'
import EntitySkeleton from '@/components/EntitySkeleton'
import { getIndianFormattedDate } from '@/lib/formatIndianDate'
import { Eye, EyeOff, Copy } from 'lucide-react'

type LoginTokenRow = LoginFormValues & {
  _id: string
  loginToken: string
}

export default function LoginKeyClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [visibleTokens, setVisibleTokens] = useState<Record<string, boolean>>(
    {},
  )
  const [editingLogin, setEditingLogin] = useState<
    (LoginFormValues & { _id?: string }) | null
  >(null)

  // Fetch Login Tokens
  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/login-generate-token`,
    fetcher,
  )

  const loginTokens: (LoginFormValues & { _id: string })[] = useMemo(
    () => data?.data ?? [],
    [data],
  )

  const handleAdd = () => {
    setEditingLogin(null)
    setSheetOpen(true)
  }

  const handleEdit = (login: LoginFormValues & { _id: string }) => {
    setEditingLogin(login)
    setSheetOpen(true)
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await fetchClient(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/login-generate-token/${id}`,
        {
          method: 'DELETE',
        },
      )

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.message || 'Failed to delete login token')
      }

      toast.success('Login token deleted successfully!', {
        description: getIndianFormattedDate(),
      })

      mutate()
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong')
    }
  }

  const handleSave = async () => {
    setSheetOpen(false)
    setEditingLogin(null)
    await mutate()
  }

  const toggleTokenVisibility = (id: string) => {
    setVisibleTokens((prev) => ({
      ...prev,
      [id]: !prev[id],
    }))
  }

  const copyToken = async (token: string) => {
    try {
      await navigator.clipboard.writeText(token)

      toast.success('Login key copied!', {
        description: getIndianFormattedDate(),
      })
    } catch {
      toast.error('Failed to copy login key')
    }
  }

  const columns: ColumnDef<LoginFormValues & { _id: string }>[] = [
    {
      id: 'select',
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

    {
      accessorKey: 'name',
      header: sortableHeader('User / Team Name'),
      cell: ({ row }) => (
        <span className="font-medium">{row.original.name}</span>
      ),
    },

    {
      accessorKey: 'loginToken',
      header: sortableHeader('Login Key'),
      cell: ({ row }) => {
        const token = row.original.loginToken ?? ''
        const isVisible = visibleTokens[row.original._id]

        return (
          <div className="flex items-center gap-2">
            <code className="font-mono text-sm bg-muted px-2 py-1 rounded">
              {isVisible ? token : '••••••••••••••••'}
            </code>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleTokenVisibility(row.original._id)}
                  >
                    {isVisible ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {isVisible ? 'Hide key' : 'Show key'}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => copyToken(token)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Copy key</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },

    {
      accessorKey: 'status',
      header: sortableHeader('Status'),
      cell: ({ row }) => {
        const status = row.original.status

        const isActive = status?.toLowerCase() === 'active'

        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              isActive
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {status}
          </span>
        )
      },
    },

    {
      id: 'actions',
      header: 'Actions',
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
              <Button size="sm" className="bg-sky-800 hover:bg-sky-900">
                Delete
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>

                <AlertDialogDescription>
                  This action cannot be undone. It will permanently delete{' '}
                  <span className="font-semibold">{row.original.name}</span>.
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

  if (isLoading) {
    return <EntitySkeleton title="Login Keys" />
  }

  if (error) {
    return <div className="p-4 text-red-600">Failed to load login keys</div>
  }

  return (
    <div className="bg-background text-foreground">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Login Keys</h1>

        <Button
          onClick={handleAdd}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Add Login Key
        </Button>
      </div>

      {/* Table */}
      <DataTable data={loginTokens} columns={columns} />

      {/* Drawer */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingLogin ? 'Edit Login Key' : 'Add Login Key'}
            </h2>
          </div>

          <AddLoginKeyForm
            eventId={eventId}
            defaultValues={editingLogin || undefined}
            onSave={handleSave}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}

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

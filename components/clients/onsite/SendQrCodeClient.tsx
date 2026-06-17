'use client'

import { useState, useMemo } from 'react'
import useSWR, { mutate } from 'swr'

import { Button } from '@/components/ui/button'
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

import { DataTable } from '@/components/DataTable'

import { ColumnDef } from '@tanstack/react-table'

import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Mail,
  Loader2,
  BellRing,
  CheckCircle2,
} from 'lucide-react'

import { toast } from 'sonner'
import { fetcher } from '@/lib/fetcher'
import EntitySkeleton from '@/components/EntitySkeleton'
import { getIndianFormattedDate } from '@/lib/formatIndianDate'
import HighlightText from '@/components/HighlightText'

type BadgeType = {
  _id: string

  prefix?: string
  name?: string
  email?: string
  mobile?: string

  regNum?: string

  bulkEmailSent?: boolean
  singleEmailSent?: boolean

  singleEmailSentAt?: string
  bulkEmailSentAt?: string
}

export default function SendQrCodeClient({ eventId }: { eventId: string }) {
  const [sendingBadgeId, setSendingBadgeId] = useState<string | null>(null)

  const [bulkSending, setBulkSending] = useState(false)

  const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/onsite/badges`

  const { data, error, isLoading } = useSWR(API_URL, fetcher)

  const badges = useMemo(() => {
    return data?.data || []
  }, [data])

  /* =====================================================
     ALL EMAILS SENT
  ===================================================== */

  const allEmailsSent = useMemo(() => {
    return badges.length > 0 && badges.every((item: any) => item.bulkEmailSent)
  }, [badges])

  /* =====================================================
     SINGLE EMAIL
  ===================================================== */

  const handleSendSingleEmail = async (badgeId: string) => {
    try {
      setSendingBadgeId(badgeId)

      const token = localStorage.getItem('token')

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/onsite/send-single-badge-email/${badgeId}`,
        {
          method: 'POST',

          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Failed to send email')
      }

      toast.success('Badge email sent successfully')

      mutate(API_URL)
    } catch (error: any) {
      toast.error(error.message || 'Something went wrong')
    } finally {
      setSendingBadgeId(null)
    }
  }

  /* =====================================================
     BULK EMAIL
  ===================================================== */

  const handleBulkEmails = async () => {
    try {
      setBulkSending(true)

      const token = localStorage.getItem('token')

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/onsite/send-badge-emails`,
        {
          method: 'POST',

          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Failed to send emails')
      }

      toast.success(`${result.totalSent} badge emails sent successfully`)

      mutate(API_URL)
    } catch (error: any) {
      toast.error(error.message || 'Something went wrong')
    } finally {
      setBulkSending(false)
    }
  }

  /* =====================================================
     TABLE COLUMNS
  ===================================================== */

  const columns: ColumnDef<BadgeType>[] = [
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

      enableSorting: false,
      enableHiding: false,
    },

    {
      accessorKey: 'regNum',

      header: sortableHeader('Reg Number'),
    },

    {
      id: 'attendee',

      header: sortableHeader('Attendee Name'),

      cell: ({ row, table }) => {
        const { prefix, name } = row.original

        const search = table.getState().globalFilter || ''

        return (
          <div className="flex flex-col">
            <span className="font-medium">
              <HighlightText text={`${prefix || 'Dr'} ${name}`} search={search} />
            </span>
          </div>
        )
      },
    },

    {
      id: 'contactDetails',

      header: sortableHeader('Contact Details'),

      cell: ({ row }) => {
        const { email, mobile } = row.original

        return (
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-900">
              {email || '-'}
            </span>

            <span className="text-xs text-gray-500">{mobile || '-'}</span>
          </div>
        )
      },
    },

    {
      accessorKey: 'singleEmailSentAt',

      header: 'Email Sent At',

      cell: ({ row }) => {
        const value = row.original.singleEmailSentAt || row.original.bulkEmailSentAt

        return value ? getIndianFormattedDate(new Date(value)) : 'Not sent yet'
      },
    },

    /* =====================================================
         ACTIONS
      ===================================================== */

    {
      id: 'actions',

      header: 'Actions',

      cell: ({ row }) => {
        const badge = row.original

        const isSending = sendingBadgeId === badge._id

        return (
          <div className="flex items-center gap-2">
            {/* EMAIL SENT */}

            {badge.bulkEmailSent ? (
              <Button
                size="sm"
                disabled
                className="bg-sky-700 text-white hover:bg-sky-700"
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Email Sent
              </Button>
            ) : (
              <Button
                size="sm"
                disabled={isSending}
                className="bg-sky-800 hover:bg-sky-900"
                onClick={() => handleSendSingleEmail(badge._id)}
              >
                {isSending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Mail className="mr-2 h-4 w-4" />
                    Send Email
                  </>
                )}
              </Button>
            )}

            {/* RESEND */}

            {badge.bulkEmailSent && (
              <Button
                size="sm"
                variant="outline"
                disabled={isSending}
                className="border-red-500 text-red-600 hover:bg-red-50"
                onClick={() => handleSendSingleEmail(badge._id)}
              >
                {isSending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  'Send Again'
                )}
              </Button>
            )}
          </div>
        )
      },
    },
  ]

  /* =====================================================
     LOADING
  ===================================================== */

  if (isLoading) {
    return <EntitySkeleton title="Badge Emails" />
  }

  /* =====================================================
     ERROR
  ===================================================== */

  if (error) {
    return <div className="text-red-600">Failed to load badge data.</div>
  }

  return (
    <div className="bg-background text-foreground">
      {/* =====================================================
         HEADER
      ===================================================== */}

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Badge Emails</h1>

          <p className="mt-1 text-muted-foreground">
            Send badge QR emails to all attendees
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

          {/* BULK EMAIL */}

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                disabled={bulkSending || allEmailsSent}
                className="bg-sky-800 hover:bg-sky-900 text-white"
              >
                {bulkSending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending Emails...
                  </>
                ) : allEmailsSent ? (
                  <>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Bulk Emails Sent
                  </>
                ) : (
                  <>
                    <BellRing className="mr-2 h-4 w-4" />
                    Send Bulk Emails
                  </>
                )}
              </Button>
            </AlertDialogTrigger>

            {!allEmailsSent && (
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Send Bulk Badge Emails?</AlertDialogTitle>

                  <AlertDialogDescription>
                    This will send badge emails with QR codes to all attendees
                    who have not received their email yet.
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>

                  <AlertDialogAction
                    onClick={handleBulkEmails}
                    className="bg-sky-800 hover:bg-sky-900"
                  >
                    Send All Emails
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            )}
          </AlertDialog>
        </div>
      </div>

      {/* =====================================================
         STATS
      ===================================================== */}

      <div className="mb-5 rounded-2xl border bg-gradient-to-br from-sky-50 to-sky-100 p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Total Badge Emails</p>

            <h2 className="mt-1 text-3xl font-bold text-sky-700">
              {data?.total ?? badges.length}
            </h2>
          </div>

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-600/10">
            <Mail className="h-7 w-7 text-sky-700" />
          </div>
        </div>
      </div>

      {/* =====================================================
         TABLE
      ===================================================== */}

      <DataTable
        columns={columns}
        data={badges}
        loading={isLoading}
        searchPlaceholder="Search attendee..."
        searchKeys={[
          'name',
          'email',
          'mobile',
          'regNum',
          'city',
          'state',
          'department',
          'affiliation',
          'designation',
        ]}
      />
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
        onClick={() => column.toggleSorting(sorted === 'asc')}
      >
        {label}

        {sorted === 'asc' && <ArrowUp className="ml-2 h-4 w-4" />}

        {sorted === 'desc' && <ArrowDown className="ml-2 h-4 w-4" />}

        {!sorted && <ArrowUpDown className="ml-2 h-4 w-4" />}
      </Button>
    )
  }

  HeaderComponent.displayName = `SortableHeader(${label})`

  return HeaderComponent
}

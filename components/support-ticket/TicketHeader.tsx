'use client'

import { Clock3, CircleUserRound, Hash } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { getIndianFormattedDate } from '@/lib/formatIndianDate'
import { priorityVariant, statusVariant } from '@/lib/constants'

type TicketHeaderProps = {
  ticket: {
    _id: string
    ticketNumber: string
    subject: string
    moduleId: string
    subModuleId?: string
    priority: 'Low' | 'Medium' | 'High' | 'Critical'
    status:
      | 'Pending'
      | 'Assigned'
      | 'Under Review'
      | 'Resolved'
      | 'Closed'
      | 'Reopened'

    raisedBy?: {
      name?: string
      fullName?: string
      email?: string
    }

    assignedTo?: {
      name?: string
      fullName?: string
      email?: string
    } | null

    createdAt: string
    updatedAt: string
  }
}



export default function TicketHeader({ ticket }: TicketHeaderProps) {
  return (
    <div className="rounded-xl border bg-background">
      <div className="space-y-5 p-6">
        {/* ============================================================
            SUBJECT
        ============================================================ */}

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="font-semibold">
              <Hash className="mr-1 h-3.5 w-3.5" />
              {ticket.ticketNumber}
            </Badge>

            <Badge
              variant="outline"
              className={priorityVariant[ticket.priority]}
            >
              {ticket.priority}
            </Badge>

            <Badge variant="outline" className={statusVariant[ticket.status]}>
              {ticket.status}
            </Badge>
          </div>

          <h1 className="text-2xl font-bold tracking-tight">
            {ticket.subject}
          </h1>
        </div>

        <Separator />

        {/* ============================================================
            DETAILS
        ============================================================ */}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Module
            </p>

            <p className="mt-1 font-medium">{ticket.moduleId}</p>

            {ticket.subModuleId && (
              <p className="text-sm text-muted-foreground">
                {ticket.subModuleId}
              </p>
            )}
          </div>

          <div className="flex gap-3">
            <CircleUserRound className="mt-0.5 h-5 w-5 text-muted-foreground" />

            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Raised By
              </p>

              <p className="font-medium">
                {ticket.raisedBy?.fullName || ticket.raisedBy?.name || '-'}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <CircleUserRound className="mt-0.5 h-5 w-5 text-muted-foreground" />

            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Assigned To
              </p>

              <p className="font-medium">
                {ticket.assignedTo?.fullName ||
                  ticket.assignedTo?.name ||
                  'Unassigned'}
              </p>

              {ticket.assignedTo?.email && (
                <p className="text-sm text-muted-foreground">
                  {ticket.assignedTo.email}
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-3">
            <Clock3 className="mt-0.5 h-5 w-5 text-muted-foreground" />

            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Created
              </p>

              <p className="font-medium">
                {getIndianFormattedDate(new Date(ticket.createdAt))}
              </p>

              <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">
                Last Updated
              </p>

              <p className="font-medium">
                {getIndianFormattedDate(new Date(ticket.updatedAt))}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

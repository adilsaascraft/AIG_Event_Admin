'use client'

import {
  CalendarClock,
  CircleUserRound,
  FolderKanban,
  Flag,
  Hash,
  Layers3,
  ShieldCheck,
} from 'lucide-react'
import { priorityVariant, statusVariant } from '@/lib/constants'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

import { getIndianFormattedDate } from '@/lib/formatIndianDate'

type TicketInfoCardProps = {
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
      _id: string
      fullName?: string
      name?: string
      email?: string
    }

    assignedTo?: {
      _id: string
      fullName?: string
      name?: string
      email?: string
    } | null

    resolution?: {
      summary?: string
      resolvedAt?: string
    }

    createdAt: string

    updatedAt: string
  }
}



export default function TicketInfoCard({ ticket }: TicketInfoCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ticket Information</CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Ticket Number */}

        <InfoRow icon={<Hash className="h-4 w-4" />} label="Ticket Number">
          <span className="font-semibold">{ticket.ticketNumber}</span>
        </InfoRow>

        {/* Subject */}

        <InfoRow icon={<Layers3 className="h-4 w-4" />} label="Subject">
          <span>{ticket.subject}</span>
        </InfoRow>

        {/* Module */}

        <InfoRow icon={<FolderKanban className="h-4 w-4" />} label="Module">
          <div>
            <div>{ticket.moduleId}</div>

            {ticket.subModuleId && (
              <div className="text-xs text-muted-foreground">
                {ticket.subModuleId}
              </div>
            )}
          </div>
        </InfoRow>

        {/* Priority */}

        <InfoRow icon={<Flag className="h-4 w-4" />} label="Priority">
          <Badge className={priorityVariant[ticket.priority]}>
            {ticket.priority}
          </Badge>
        </InfoRow>

        {/* Status */}

        <InfoRow icon={<ShieldCheck className="h-4 w-4" />} label="Status">
          <Badge className={statusVariant[ticket.status]}>
            {ticket.status}
          </Badge>
        </InfoRow>

        <Separator />

        {/* Raised By */}

        <InfoRow
          icon={<CircleUserRound className="h-4 w-4" />}
          label="Raised By"
        >
          <div>
            <div className="font-medium">
              {ticket.raisedBy?.fullName || ticket.raisedBy?.name || '-'}
            </div>
          </div>
        </InfoRow>

        {/* Assigned */}

        <InfoRow
          icon={<CircleUserRound className="h-4 w-4" />}
          label="Assigned To"
        >
          {ticket.assignedTo ? (
            <div>
              <div className="font-medium">
                {ticket.assignedTo.fullName || ticket.assignedTo.name}
              </div>

              <div className="text-xs text-muted-foreground">
                {ticket.assignedTo.email}
              </div>
            </div>
          ) : (
            <span className="text-muted-foreground">Unassigned</span>
          )}
        </InfoRow>

        <Separator />

        {/* Created */}

        <InfoRow icon={<CalendarClock className="h-4 w-4" />} label="Created">
          {getIndianFormattedDate(new Date(ticket.createdAt))}
        </InfoRow>

        {/* Updated */}

        <InfoRow icon={<CalendarClock className="h-4 w-4" />} label="Updated">
          {getIndianFormattedDate(new Date(ticket.updatedAt))}
        </InfoRow>

        {/* Resolution */}

        {ticket.resolution?.summary && (
          <>
            <Separator />

            <div className="space-y-2 rounded-lg border bg-muted/40 p-4">
              <h4 className="font-semibold">Resolution</h4>

              <p className="text-sm">{ticket.resolution.summary}</p>

              {ticket.resolution.resolvedAt && (
                <p className="text-xs text-muted-foreground">
                  Resolved on{' '}
                  {getIndianFormattedDate(
                    new Date(ticket.resolution.resolvedAt),
                  )}
                </p>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

type InfoRowProps = {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
}

function InfoRow({ icon, label, children }: InfoRowProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-1 text-muted-foreground">{icon}</div>

      <div className="flex-1">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          {label}
        </p>

        <div className="mt-1 text-sm">{children}</div>
      </div>
    </div>
  )
}

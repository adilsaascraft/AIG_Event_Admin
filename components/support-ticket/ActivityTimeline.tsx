'use client'

import {
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock3,
  MessageCircle,
  RotateCcw,
  Shield,
  UserPlus2,
} from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getIndianFormattedDate } from '@/lib/formatIndianDate'

type ActivityAction =
  | 'Ticket Created'
  | 'Reply Added'
  | 'Assigned'
  | 'Status Changed'
  | 'Internal Note Added'
  | 'Reopened'
  | 'Resolved'
  | 'Closed'

type Activity = {
  _id: string

  type: ActivityAction

  action: string

  remarks?: string

  performedBy?: {
    _id: string
    fullName?: string
    name?: string
    email?: string
  }

  createdAt: string
}

interface ActivityTimelineProps {
  activities: Activity[]
}

const activityConfig: Record<
  ActivityAction,
  {
    icon: React.ReactNode
    color: string
  }
> = {
  'Ticket Created': {
    icon: <Circle className="h-4 w-4" />,
    color: 'bg-blue-100 text-blue-700',
  },

  'Reply Added': {
    icon: <MessageCircle className="h-4 w-4" />,
    color: 'bg-sky-100 text-sky-700',
  },

  'Status Changed': {
    icon: <Clock3 className="h-4 w-4" />,
    color: 'bg-yellow-100 text-yellow-700',
  },

  Assigned: {
    icon: <UserPlus2 className="h-4 w-4" />,
    color: 'bg-violet-100 text-violet-700',
  },

  Reopened: {
    icon: <RotateCcw className="h-4 w-4" />,
    color: 'bg-red-100 text-red-700',
  },

  Resolved: {
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: 'bg-emerald-100 text-emerald-700',
  },

  Closed: {
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: 'bg-slate-100 text-slate-700',
  },

  'Internal Note Added': {
    icon: <Shield className="h-4 w-4" />,
    color: 'bg-orange-100 text-orange-700',
  },
}

export default function ActivityTimeline({
  activities,
}: ActivityTimelineProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity Timeline</CardTitle>
      </CardHeader>

      <CardContent>
        {!activities.length ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            No activities available.
          </div>
        ) : (
          <div className="relative">
            <div className="absolute bottom-0 left-[18px] top-0 w-px bg-border" />

            <div className="space-y-6">
              {activities.map((activity) => {
                const config =
                  activityConfig[activity.type] ?? ''

                const user =
                  activity.performedBy?.fullName ||
                  activity.performedBy?.name ||
                  'System'

                return (
                  <div key={activity._id} className="relative flex gap-4">
                    {/* Timeline Dot */}

                    <div
                      className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${config.color}`}
                    >
                      {config.icon}
                    </div>

                    {/* Content */}

                    <div className="flex-1 rounded-lg border bg-background p-4 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-semibold">{activity.action}</h4>

                        <Badge variant="outline" className="text-xs">
                          {getIndianFormattedDate(new Date(activity.createdAt))}
                        </Badge>
                      </div>

                      {activity.remarks && (
                        <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                          {activity.remarks}
                        </p>
                      )}

                      <div className="mt-3 text-xs text-muted-foreground">
                        By{' '}
                        <span className="font-medium text-foreground">
                          {user}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

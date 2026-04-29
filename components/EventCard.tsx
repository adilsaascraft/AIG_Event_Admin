'use client'
import Image from 'next/image'
import { JSX } from 'react'
import { useRouter } from 'next/navigation'
import { EventType } from "@/types/event"
import {
  Calendar,
  MapPin,
  Clock3,
  History,
  FileText,
  Check,
  MapIcon,
  Tag,
  Layers,
  Users,
  Building2,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import clsx from 'clsx'
import { getIndianFormattedDate } from '@/lib/formatIndianDate'


type EventCardProps = {
  event: EventType
}

export default function EventCard({ event }: EventCardProps) {
  const router = useRouter()

 /* ✅ FORMAT DATES (FIXED POSITION) */
  const formattedStart = event.startDateTime
    ? getIndianFormattedDate(new Date(event.startDateTime))
    : "-"

  const formattedEnd = event.endDateTime
    ? getIndianFormattedDate(new Date(event.endDateTime))
    : "-"

  /* ✅ STATUS MAP (ONLY 3 STATES) */
  const statusMap: Record<string, { color: string; icon: JSX.Element }> = {
    Live: {
      color: "bg-green-100 text-green-700",
      icon: <Check className="h-5 w-5 mr-1" />,
    },
    Upcoming: {
      color: "bg-purple-100 text-purple-700",
      icon: <Clock3 className="h-5 w-5 mr-1" />,
    },
    Past: {
      color: "bg-orange-100 text-orange-700",
      icon: <History className="h-5 w-5 mr-1" />,
    },
  }

  const handleManage = () => {
    router.push(`/events/${event._id}/dashboard`)
  }

const currentStatus = statusMap[event.dynamicStatus] || statusMap.Upcoming
  const displayStatus = event.dynamicStatus

  return (
    <Card className="flex flex-col md:flex-row items-start md:items-center p-4 gap-4 relative shadow-sm">
      {/* Event Image */}
      <div className="w-[150px] h-[200px] relative">
        <Image
          src={event.eventImage}
          alt={event.eventName}
          fill
          sizes="(max-width: 150px) 100vw, 200px"
          className="object-cover rounded-md"
        />
      </div>

      {/* Content */}
      <CardContent className="flex-1 p-0 space-y-2 text-sm">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-sky-800">
            {event.eventName}
          </h2>
          <span
            className={clsx(
              "inline-flex items-center text-xs font-semibold px-2 py-1 rounded",
              currentStatus.color
            )}
          >
            {currentStatus.icon}
            {displayStatus}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <MapIcon size={16} />
          <span>{event.venueName?.venueName}</span>
        </div>

        {/* ✅ FIXED DATE */}
        <div className="flex items-center gap-2">
          <Calendar size={16} />
          <span>
            {formattedStart} - {formattedEnd}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Tag size={16} />
            <span>{event.eventType}</span>
          </div>
          <div className="flex items-center gap-1">
            <Layers size={16} />
            <span>{event.eventCategory}</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Users size={16} />
            <span>{event.organizer?.organizerName}</span>
          </div>
          <div className="flex items-center gap-1">
            <Building2 size={16} />
            <span>{event.department?.departmentName}</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Layers size={16} />
            <span>{event.groupName?.groupName}</span>
          </div>

          {event.brochureUpload && (
            <div className="flex items-center gap-1">
              <FileText size={16} />
              <a
                href={event.brochureUpload}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-700 hover:underline"
              >
                View Brochure
              </a>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <MapPin size={16} />
          <span>
            {[event.city, event.state, event.country]
              .filter(Boolean)
              .join(", ")}
          </span>
        </div>
      </CardContent>

      {/* Manage Button */}
      <div className="absolute top-4 right-4">
        <Button
          className="bg-sky-800 hover:bg-sky-900 text-white px-4 py-2 rounded-lg"
          onClick={handleManage}
        >
          Manage
        </Button>
      </div>
    </Card>
  )
}

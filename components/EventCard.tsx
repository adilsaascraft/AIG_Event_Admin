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
import CountdownTimer from './CountdownTimer'
import EventProgressBar from './EventProgressBar'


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
    <Card className="flex flex-col md:flex-row p-4 gap-4 relative shadow-sm overflow-hidden">

  {/* Event Image */}
  <div className="w-full md:w-[300px] h-[220px] md:h-[250px] relative shrink-0">
    <Image
      src={event.eventImage}
      alt={event.eventName}
      fill
      sizes="(max-width: 768px) 100vw, 300px"
      className="object-cover rounded-md"
    />
  </div>

  {/* Content */}
  <CardContent className="p-0 space-y-3 text-sm flex-1 min-w-0 w-full">

   <div className="flex items-center gap-4 flex-wrap">
  {/* Event Name */}
  <h3 className="text-base font-semibold text-sky-800 leading-6 break-words">
    {event.eventName}
  </h3>

  {/* Status Badge */}
  <div
    className={clsx(
      "inline-flex items-center px-3 py-1 rounded-full text-xs font-medium",
      currentStatus.color
    )}
  >
    {currentStatus.icon}
    {displayStatus}
  </div>
</div>

    {/* Venue */}
    <div className="flex items-start gap-2 text-gray-600 w-full">
      <MapIcon size={14} className="mt-1 shrink-0" />
      <span className="break-words whitespace-normal">
        {event.venueName?.venueName}
      </span>
    </div>

    {/* Date */}
    <div className="flex items-start gap-2 text-gray-600 w-full">
      <Calendar size={14} className="mt-1 shrink-0" />
      <span className="break-words whitespace-normal">
        {formattedStart} – {formattedEnd}
      </span>
    </div>

    {/* Type + Category */}
    <div className="flex flex-wrap items-start gap-4 text-gray-700">
      <div className="flex items-start gap-1 min-w-0">
        <Tag size={14} className="mt-1 shrink-0" />
        <span className="break-words whitespace-normal">
          {event.eventType}
        </span>
      </div>

      <div className="flex items-start gap-1 min-w-0">
        <Layers size={14} className="mt-1 shrink-0" />
        <span className="break-words whitespace-normal">
          {event.eventCategory}
        </span>
      </div>
    </div>

    {/* Organizer + Department */}
    <div className="flex flex-wrap items-start gap-4 text-gray-700">
      <div className="flex items-start gap-1 min-w-0">
        <Users size={14} className="mt-1 shrink-0" />
        <span className="break-words whitespace-normal">
          {event.organizer?.organizerName}
        </span>
      </div>

      <div className="flex items-start gap-1 min-w-0">
        <Building2 size={14} className="mt-1 shrink-0" />
        <span className="break-words whitespace-normal">
          {event.department?.departmentName}
        </span>
      </div>
    </div>

    {/* Group + Brochure */}
    <div className="flex flex-wrap items-start gap-4 text-gray-700">
      <div className="flex items-start gap-1 min-w-0">
        <Layers size={14} className="mt-1 shrink-0" />
        <span className="break-words whitespace-normal">
          {event.groupName?.groupName}
        </span>
      </div>

      {event.brochureUpload && (
        <div className="flex items-start gap-1">
          <FileText size={14} className="mt-1 shrink-0" />
          <a
            href={event.brochureUpload}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-700 hover:underline break-all"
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

    {/* Countdown */}
    {event.dynamicStatus === "Upcoming" && (
      <div className="w-full">
        <CountdownTimer
          startDateTime={event.startDateTime}
          endDateTime={event.endDateTime}
          dynamicStatus={event.dynamicStatus}
        />
      </div>
    )}

    {/* Progress bar */}
    <div className="w-full">
      <EventProgressBar
        startDateTime={event.startDateTime}
        endDateTime={event.endDateTime}
        status={event.dynamicStatus}
      />
    </div>
  </CardContent>

  {/* Button */}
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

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
    <Card className="flex flex-col md:flex-row items-start md:items-center p-4 gap-4 relative shadow-sm">
      {/* Event Image */}
      <div className="w-[300px] h-[250px] relative">
        <Image
          src={event.eventImage}
          alt={event.eventName}
          fill
          sizes="(max-width: 150px) 100vw, 200px"
          className="object-cover rounded-md"
        />
      </div>

      {/* Content */}
      <CardContent className="p-0 space-y-2 text-sm">
            <h3 className="text-base font-semibold text-sky-800 truncate">
              {event.eventName}
            </h3>

            <div className="flex items-center gap-2 text-gray-600">
              <MapIcon size={14} />
              <span className="truncate">
                {event.venueName?.venueName}
              </span>
            </div>

            {/* ✅ FIXED DATE */}
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar size={14} />
              <span>
                {formattedStart} – {formattedEnd}
              </span>
            </div>

            <div className="flex items-center gap-4 text-gray-700">
              <div className="flex items-center gap-1">
                <Tag size={14} />
                <span>{event.eventType}</span>
              </div>
              <div className="flex items-center gap-1">
                <Layers size={14} />
                <span>{event.eventCategory}</span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-gray-700">
              <div className="flex items-center gap-1">
                <Users size={14} />
                <span className="truncate">
                  {event.organizer?.organizerName}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Building2 size={14} />
                <span className="truncate">
                  {event.department?.departmentName}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-4 text-gray-700">
              <div className="flex items-center gap-1">
                <Layers size={14} />
                <span className="truncate">
                  {event.groupName?.groupName}
                </span>
              </div>

              {event.brochureUpload && (
                <div className="flex items-center gap-1">
                  <FileText size={14} />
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

           
            {/* ⏳ Countdown */}
              {event.dynamicStatus === "Upcoming" && (
                <CountdownTimer
                  startDateTime={event.startDateTime}
                  endDateTime={event.endDateTime}
                  dynamicStatus={event.dynamicStatus}
                />
              )}

              {/* 📊 Progress bar (Live only) */}
              <EventProgressBar
                startDateTime={event.startDateTime}
                endDateTime={event.endDateTime}
                status={event.dynamicStatus}
              />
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

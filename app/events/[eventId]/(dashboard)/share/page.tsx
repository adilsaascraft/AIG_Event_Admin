'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import {
  FaFacebookF,
  FaTwitter,
  FaWhatsapp,
  FaLinkedinIn,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaGlobe,
  FaBuilding,
} from 'react-icons/fa'

type EventType = {
  id: string
  eventName: string
  shortName: string
  eventImage: string
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  venueName: string
  venueAddress: string
  organizerName: string
  departmentName: string
  city: string
  state: string
  country: string
  eventType: string
  eventCategory: string
  googleMapLink?: string
  website?: string
}

export default function SharePage() {
  const { eventId } = useParams()
  const [event, setEvent] = useState<EventType | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true)
        const res = await fetch(
          `https://aig-hospital-event.onrender.com/api/events/${eventId}`
        )
        if (!res.ok) throw new Error('Failed to fetch event')
        const result = await res.json()

        const data = result?.data
        if (data) {
          setEvent({
            id: data._id,
            eventName: data.eventName,
            shortName: data.shortName,
            eventImage:
              data.eventImage ||
              'https://via.placeholder.com/400x200?text=Event+Image',
            startDate: data.startDate,
            endDate: data.endDate,
            startTime: data.startTime,
            endTime: data.endTime,
            venueName: data.venueName?.venueName || 'Venue not specified',
            venueAddress:
              data.venueName?.venueAddress || 'Address not available',
            organizerName: data.organizer?.organizerName || 'Organizer',
            departmentName: data.department?.departmentName || 'Department',
            city: data.city || 'City not available',
            state: data.state || 'State not available',
            country: data.country || 'Country not available',
            eventType: data.eventType || 'Type not specified',
            eventCategory: data.eventCategory || 'Category not specified',
            googleMapLink: data.venueName?.googleMapLink,
            website: data.venueName?.website,
          })
        } else {
          throw new Error('Event not found')
        }
      } catch (err: any) {
        console.error('Error fetching event:', err)
        setError(err.message || 'Something went wrong')
      } finally {
        setLoading(false)
      }
    }

    if (eventId) fetchEvent()
  }, [eventId])

  const shareUrl =
    typeof window !== 'undefined' ? window.location.href : ''
  const encodedTitle = event?.eventName
    ? encodeURIComponent(event.eventName)
    : ''
  const encodedUrl = encodeURIComponent(shareUrl)

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-500">
        Loading event details...
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="p-6 text-center text-red-500">
        {error || 'Event not found'}
      </div>
    )
  }

  return (
    <div className="p-6 max-h-screen mx-auto bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4 text-center">
        Share This Event
      </h2>

      {/* Event Info Card */}
      <div className="bg-sky-50 p-4 rounded mb-4 shadow-sm">
        <div className="flex justify-center items-center mt-3">
          <Image
            src={event.eventImage}
            alt={event.eventName}
            width={400}
            height={180}
            className="rounded-md object-cover"
          />
        </div>

        <h3 className="text-xl font-semibold mt-3 mb-2 text-center">
          {event.eventName}
        </h3>

        <div className="text-center text-sm text-gray-600 mb-2">
          {event.eventCategory} • {event.eventType}
        </div>

        <div className="flex items-center justify-center gap-2 mb-1">
          <FaCalendarAlt size={16} color="gray" />
          <span className="text-sm text-gray-700">
            {event.startDate} - {event.endDate} | 🕒 {event.startTime} -{' '}
            {event.endTime} ({' '}
            <span className="font-medium">{event.country}</span> )
          </span>
        </div>

        <div className="flex items-center justify-center gap-2 mb-1">
          <FaMapMarkerAlt size={16} color="gray" />
          <span className="text-sm text-gray-700 text-center">
            {event.venueName} — {event.venueAddress}
          </span>
        </div>

        {event.googleMapLink && (
          <div className="text-center mb-2">
            <a
              href={event.googleMapLink}
              target="_blank"
              className="text-sky-700 underline text-sm"
              rel="noopener noreferrer"
            >
              View on Google Maps
            </a>
          </div>
        )}

        <div className="flex justify-center items-center mt-3">
          <Button className="px-5 py-1 text-sm bg-red-500 hover:bg-red-600 text-white rounded">
            Register Now
          </Button>
        </div>

        <div className="border-t border-gray-200 mt-4 pt-3 text-center text-sm text-gray-700">
          <div className="flex justify-center gap-4 flex-wrap">
            <div className="flex items-center gap-1">
              <FaBuilding size={14} color="gray" />
              <span>{event.organizerName}</span>
            </div>
            <div className="flex items-center gap-1">
              <FaGlobe size={14} color="gray" />
              <span>{event.departmentName}</span>
            </div>
            {event.website && (
              <a
                href={event.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-700 underline"
              >
                Visit Website
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Social Share Buttons */}
      <div className="flex justify-center gap-4">
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600"
        >
          <FaFacebookF size={24} />
        </a>
        <a
          href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-400"
        >
          <FaTwitter size={24} />
        </a>
        <a
          href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-green-600"
        >
          <FaWhatsapp size={24} />
        </a>
        <a
          href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodedUrl}&title=${encodedTitle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-700"
        >
          <FaLinkedinIn size={24} />
        </a>
      </div>
    </div>
  )
}

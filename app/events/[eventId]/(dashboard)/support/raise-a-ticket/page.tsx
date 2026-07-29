"use client";

import { useParams } from "next/navigation";
import AllSupportClient from '@/components/clients/SupportClient'

export default function AllSupportPage() {
  const { eventId } = useParams() // 👈 from the route /events/[eventId]
  if (!eventId || Array.isArray(eventId)) return null

  return (
    <div className="p-4">
      <AllSupportClient eventId={eventId} />
    </div>
  )
}

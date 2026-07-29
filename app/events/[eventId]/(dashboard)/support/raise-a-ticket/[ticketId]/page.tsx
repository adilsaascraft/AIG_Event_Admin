"use client";

import { useParams } from "next/navigation";
import TicketConversationClient from '@/components/clients/TicketConversationClient'

export default function TicketConversationPage() {
  const { ticketId } = useParams() // 👈 from the route /events/[eventId]
  if (!ticketId || Array.isArray(ticketId)) return null

  return (
    <div className="p-4">
      <TicketConversationClient ticketId={ticketId} />
    </div>
  )
}

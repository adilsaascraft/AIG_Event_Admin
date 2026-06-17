"use client";

import { useParams } from "next/navigation";
import SendQrCodeClient from "@/components/clients/onsite/SendQrCodeClient";

export default function SendQrCodePage() {
  const { eventId } = useParams()

  if (!eventId || Array.isArray(eventId)) return null

  return (
    <div className="p-4">
      <SendQrCodeClient eventId={eventId} />
    </div>
  )
}

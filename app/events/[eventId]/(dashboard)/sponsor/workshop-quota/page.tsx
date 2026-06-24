"use client";

import { useParams } from "next/navigation";
import SponsorWorkshopQuotaClient from '@/components/clients/sponsor/SponsorWorkshopQuotaClient'

export default function SponsorWorkshopQuotaPage() {
  const { eventId } = useParams()
  if (!eventId || Array.isArray(eventId)) return null

  return (
    <div className="p-4">
      <SponsorWorkshopQuotaClient eventId={eventId} />
    </div>
  )
}

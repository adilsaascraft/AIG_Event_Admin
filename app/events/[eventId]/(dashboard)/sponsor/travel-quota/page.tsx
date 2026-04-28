"use client";

import { useParams } from "next/navigation";
import SponsorTravelQuotaClient from "@/components/clients/sponsor/SponsorTravelQuotaClient";

export default function SponsorAccomodationQuotaPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <SponsorTravelQuotaClient eventId={eventId} />
    </div>
  );
}

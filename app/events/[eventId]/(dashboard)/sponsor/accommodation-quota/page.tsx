"use client";

import { useParams } from "next/navigation";
import SponsorAccomodationQuotaClient from "@/components/clients/sponsor/SponsorAccomodationQuotaClient";

export default function SponsorAccomodationQuotaPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <SponsorAccomodationQuotaClient eventId={eventId} />
    </div>
  );
}

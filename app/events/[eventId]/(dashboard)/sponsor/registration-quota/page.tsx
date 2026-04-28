"use client";

import { useParams } from "next/navigation";
import SponsorRegistrationQuotaClient from "@/components/clients/sponsor/SponsorRegistrationQuotaClient";

export default function SponsorRegistrationQuotaPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <SponsorRegistrationQuotaClient eventId={eventId} />
    </div>
  );
}

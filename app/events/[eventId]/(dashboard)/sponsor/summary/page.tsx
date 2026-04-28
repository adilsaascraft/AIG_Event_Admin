"use client";

import { useParams } from "next/navigation";
import SponsorSummaryClient from "@/components/clients/sponsor/SponsorSummaryClient";

export default function SponsorSummaryPage() {
  const { eventId } = useParams();

  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <SponsorSummaryClient eventId={eventId} />
    </div>
  );
}
"use client";

import { useParams } from "next/navigation";
import SponsorBoothClient from "@/components/clients/sponsor/SponsorBoothClient";

export default function SponsorBoothPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <SponsorBoothClient eventId={eventId} />
    </div>
  );
}

"use client";

import { useParams } from "next/navigation";
import SponsorHallClient from "@/components/clients/sponsor/SponsorHallClient";

export default function SponsorHallPage() {
  const { eventId } = useParams(); // 👈 from the route /events/[eventId]
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <SponsorHallClient eventId={eventId} />
    </div>
  );
}

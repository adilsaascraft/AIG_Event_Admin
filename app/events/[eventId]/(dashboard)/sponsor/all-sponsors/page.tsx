"use client";

import { useParams } from "next/navigation";
import AllSponsorClient from "@/components/clients/sponsor/AllSponsorsClient";

export default function AllSponsorPage() {
  const { eventId } = useParams(); // 👈 from the route /events/[eventId]
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AllSponsorClient eventId={eventId} />
    </div>
  );
}

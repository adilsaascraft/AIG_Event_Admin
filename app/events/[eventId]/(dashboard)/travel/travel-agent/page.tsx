"use client";

import { useParams } from "next/navigation";
import TravelAgentClient from "@/components/clients/travel/TravelAgentClient";

export default function TravelAgentPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <TravelAgentClient eventId={eventId} />
    </div>
  );
}

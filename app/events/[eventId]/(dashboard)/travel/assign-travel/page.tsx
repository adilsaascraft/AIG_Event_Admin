"use client";

import { useParams } from "next/navigation";
import AssignTravelClient from "@/components/clients/travel/AssignTravelClient";

export default function AssignTravelPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AssignTravelClient eventId={eventId} />
    </div>
  );
}

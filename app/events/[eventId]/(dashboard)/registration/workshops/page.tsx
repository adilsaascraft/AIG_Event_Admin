"use client";

import { useParams } from "next/navigation";
import WorkshopClient from "@/components/clients/registration/WorkshopClient";

export default function WorkshopPage() {
  const { eventId } = useParams(); // 👈 from the route /events/[eventId]
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <WorkshopClient eventId={eventId} />
    </div>
  );
}

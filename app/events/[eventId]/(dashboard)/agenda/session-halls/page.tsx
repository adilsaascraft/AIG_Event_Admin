"use client";

import { useParams } from "next/navigation";
import AgendaHallClient from "@/components/clients/agenda/AgendaHallClient";

export default function AgendaHallPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AgendaHallClient eventId={eventId} />
    </div>
  );
}

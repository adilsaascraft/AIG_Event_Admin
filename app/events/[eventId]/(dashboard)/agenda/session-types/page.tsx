"use client";

import { useParams } from "next/navigation";
import SessionTypeClient from "@/components/clients/agenda/SessionTypeClient";

export default function SessionTypePage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <SessionTypeClient eventId={eventId} />
    </div>
  );
}

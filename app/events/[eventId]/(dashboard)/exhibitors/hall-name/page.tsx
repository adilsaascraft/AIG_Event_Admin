"use client";

import { useParams } from "next/navigation";
import ExhibitorHallClient from "@/components/clients/exhibitor/ExhibitorHallClient";

export default function ExhibitorHallPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <ExhibitorHallClient eventId={eventId} />
    </div>
  );
}

"use client";

import { useParams } from "next/navigation";
import ExhibitorBoothClient from "@/components/clients/exhibitor/ExhibitorBoothClient";

export default function ExhibitorBoothPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <ExhibitorBoothClient eventId={eventId} />
    </div>
  );
}

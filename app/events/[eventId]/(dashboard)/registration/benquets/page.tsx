"use client";

import { useParams } from "next/navigation";
import BenquetClient from "@/components/clients/registration/BenquetClient";

export default function BenquetPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <BenquetClient eventId={eventId} />
    </div>
  );
}

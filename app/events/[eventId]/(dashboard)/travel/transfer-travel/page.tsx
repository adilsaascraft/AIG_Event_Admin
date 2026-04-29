"use client";

import { useParams } from "next/navigation";
import TransferTravelClient from "@/components/clients/travel/TransferTravelClient";

export default function TransferTravelPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <TransferTravelClient eventId={eventId} />
    </div>
  );
}
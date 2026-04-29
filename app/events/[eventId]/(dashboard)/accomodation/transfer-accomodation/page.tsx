"use client";

import { useParams } from "next/navigation";
import TransferAccommodationClient from "@/components/clients/accomodation/TransferAccommodationClient";

export default function TransferAccommodationPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <TransferAccommodationClient eventId={eventId} />
    </div>
  );
}
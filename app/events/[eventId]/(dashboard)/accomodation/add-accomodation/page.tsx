"use client";

import { useParams } from "next/navigation";
import AllTravelClient from "@/components/clients/travel/AllTravelClient";

export default function AllTravelPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AllTravelClient eventId={eventId} />
    </div>
  );
}

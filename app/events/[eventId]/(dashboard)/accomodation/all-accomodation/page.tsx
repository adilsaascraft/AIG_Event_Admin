"use client";

import { useParams } from "next/navigation";
import AllAccomodationClient from "@/components/clients/accomodation/AllAccomodationClient";

export default function AllAccomodationPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AllAccomodationClient eventId={eventId} />
    </div>
  );
}

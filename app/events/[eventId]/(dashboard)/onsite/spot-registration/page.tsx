"use client";

import { useParams } from "next/navigation";
import SpotRegistrationClient from "@/components/clients/onsite/SpotRegistrationClient";


export default function SpotRegistrationPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <SpotRegistrationClient eventId={eventId} />
    </div>
  )
}

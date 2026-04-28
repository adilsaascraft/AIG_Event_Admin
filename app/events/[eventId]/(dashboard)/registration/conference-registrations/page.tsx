"use client";

import { useParams } from "next/navigation";
import ConferenceRegistrationClient from "@/components/clients/registration/ConferenceRegistrationClient";

export default function ConferenceRegistrationPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <ConferenceRegistrationClient eventId={eventId} />
    </div>
  );
}

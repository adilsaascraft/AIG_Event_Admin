"use client";

import { useParams } from "next/navigation";
import WorkshopRegistrationClient from "@/components/clients/registration/WorkshopRegistrationClient";

export default function WorkshopRegistrationPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <WorkshopRegistrationClient eventId={eventId} />
    </div>
  );
}

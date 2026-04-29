"use client";

import { useParams } from "next/navigation";
import RegistrationClient from "@/components/clients/bulk/RegistrationClient";

export default function RegistrationPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <RegistrationClient eventId={eventId} />
    </div>
  );
}

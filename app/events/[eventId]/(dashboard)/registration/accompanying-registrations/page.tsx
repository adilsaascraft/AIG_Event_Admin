"use client";

import { useParams } from "next/navigation";
import AccompanyingRegistrationClient from "@/components/clients/registration/AccompanyingRegistrationClient";

export default function AccompanyingRegistrationPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AccompanyingRegistrationClient eventId={eventId} />
    </div>
  );
}

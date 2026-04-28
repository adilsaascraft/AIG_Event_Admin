"use client";

import { useParams } from "next/navigation";
import BanquetRegistrationClient from "@/components/clients/registration/BanquetRegistrationClient";

export default function BanquetRegistrationPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <BanquetRegistrationClient eventId={eventId} />
    </div>
  );
}

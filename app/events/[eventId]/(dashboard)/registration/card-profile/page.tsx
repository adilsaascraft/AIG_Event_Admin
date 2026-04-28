"use client";

import { useParams } from "next/navigation";
import CardProfileClient from "@/components/clients/registration/CardProfileClient";

export default function CardProfilePage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <CardProfileClient eventId={eventId} />
    </div>
  );
}

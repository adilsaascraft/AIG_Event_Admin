"use client";

import { useParams } from "next/navigation";
import LoginKeyClient from "@/components/clients/onsite/LoginKeyClient";

export default function LoginKeyPage() {
  const { eventId } = useParams(); // 👈 from the route /events/[eventId]
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <LoginKeyClient eventId={eventId} />
    </div>
  )
}

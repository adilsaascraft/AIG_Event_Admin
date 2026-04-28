"use client";

import { useParams } from "next/navigation";
import AssignBoothClient from "@/components/clients/sponsor/AssignBoothClient";

export default function AssignBoothPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AssignBoothClient eventId={eventId} />
    </div>
  );
}

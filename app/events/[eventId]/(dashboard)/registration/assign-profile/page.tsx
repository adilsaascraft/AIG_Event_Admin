"use client";

import { useParams } from "next/navigation";
import AssignCardClient from "@/components/clients/registration/AssignCardClient";

export default function AssignCardPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AssignCardClient eventId={eventId} />
    </div>
  );
}

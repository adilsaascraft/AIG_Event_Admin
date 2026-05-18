"use client";

import { useParams } from "next/navigation";
import ScanTypeClient from "@/components/clients/onsite/ScanTypeClient";

export default function ScanTypePage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <ScanTypeClient eventId={eventId} />
    </div>
  );
}

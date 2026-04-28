"use client";

import { useParams } from "next/navigation";
import AllExhibitorsClient from "@/components/clients/exhibitor/AllExhibitorsClient";

export default function AllExhibitorsPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AllExhibitorsClient eventId={eventId} />
    </div>
  );
}

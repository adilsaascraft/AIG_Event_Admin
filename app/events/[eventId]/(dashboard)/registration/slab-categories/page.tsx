"use client";

import { useParams } from "next/navigation";
import SlabCategoryClient from "@/components/clients/registration/SlabCategoryClient";

export default function SlabCategoryPage() {
  const { eventId } = useParams(); // 👈 from the route /events/[eventId]
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <SlabCategoryClient eventId={eventId} />
    </div>
  );
}

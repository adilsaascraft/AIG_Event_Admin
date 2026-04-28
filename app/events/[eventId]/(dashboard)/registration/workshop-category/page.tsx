"use client";

import { useParams } from "next/navigation";
import WorkshopCategoryClient from "@/components/clients/registration/WorkshopCategoryClient";

export default function WorkshopCategoryPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <WorkshopCategoryClient eventId={eventId} />
    </div>
  );
}

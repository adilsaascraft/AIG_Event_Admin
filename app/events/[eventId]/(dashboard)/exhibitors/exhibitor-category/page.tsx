"use client";

import { useParams } from "next/navigation";
import ExhibitorCategoryClient from "@/components/clients/exhibitor/ExhibitorCategoryClient";

export default function ExhibitorCategoryPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <ExhibitorCategoryClient eventId={eventId} />
    </div>
  );
}

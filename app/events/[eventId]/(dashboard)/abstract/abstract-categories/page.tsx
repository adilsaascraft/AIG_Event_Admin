"use client";

import { useParams } from "next/navigation";
import AbstractCategoryClient from "@/components/clients/abstract/AbstractCategoryClient";

export default function AbstractCategoryPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AbstractCategoryClient eventId={eventId} />
    </div>
  );
}


"use client";

import { useParams } from "next/navigation";
import AbstractReviewerClient from "@/components/clients/abstract/AbstractReviewerClient";

export default function AbstractReviewerPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AbstractReviewerClient eventId={eventId} />
    </div>
  );
}



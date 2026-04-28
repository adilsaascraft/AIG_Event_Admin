"use client";

import { useParams } from "next/navigation";
import AbstractTypeClient from "@/components/clients/abstract/AbstractTypeClient";

export default function AbstractTypePage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AbstractTypeClient eventId={eventId} />
    </div>
  );
}


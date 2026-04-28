"use client";

import { useParams } from "next/navigation";
import DiscountCodeClient from "@/components/clients/registration/DiscountCodeClient";

export default function DiscountCodePage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <DiscountCodeClient eventId={eventId} />
    </div>
  );
}

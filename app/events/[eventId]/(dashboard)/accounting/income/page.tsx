"use client";

import { useParams } from "next/navigation";
import IncomeClient from "@/components/clients/accounting/IncomeClient";

export default function IncomePage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <IncomeClient eventId={eventId} />
    </div>
  );
}

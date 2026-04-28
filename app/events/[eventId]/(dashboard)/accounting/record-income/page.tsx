"use client";

import { useParams } from "next/navigation";
import RecordIncomeClient from "@/components/clients/accounting/RecordIncomeClient";

export default function RecordIncomePage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <RecordIncomeClient eventId={eventId} />
    </div>
  );
}

"use client";

import { useParams } from "next/navigation";
import RecordExpenseClient from "@/components/clients/accounting/ExpenseRecordClient";

export default function RecordExpensePage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <RecordExpenseClient eventId={eventId} />
    </div>
  );
}

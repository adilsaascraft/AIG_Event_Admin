"use client";

import { useParams } from "next/navigation";
import AllExpensesClient from "@/components/clients/accounting/AllExpensesClient";

export default function AllExpensePage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AllExpensesClient eventId={eventId} />
    </div>
  );
}

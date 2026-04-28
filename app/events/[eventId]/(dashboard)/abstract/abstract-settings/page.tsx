"use client";

import { useParams } from "next/navigation";
import AbstractSettingClient from "@/components/clients/abstract/AbstractSettingClient";

export default function AbstractSettingPage() {
  const { eventId } = useParams();

  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AbstractSettingClient eventId={eventId} />
    </div>
  );
}

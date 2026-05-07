"use client";

import { useParams } from "next/navigation";
import RegistrationSettingClient from "@/components/clients/registration/RegistrationSettingClient";

export default function RegistrationSettingPage() {
  const { eventId } = useParams();

  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <RegistrationSettingClient eventId={eventId} defaultValues={""}/>
    </div>
  );
}

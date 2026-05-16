"use client";

import { useParams } from "next/navigation";
import SignupUserClient from "@/components/clients/registration/SignupUserClient";

export default function SignupUserPage() {
  const { eventId } = useParams();

  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <SignupUserClient eventId={eventId}/>
    </div>
  );
}

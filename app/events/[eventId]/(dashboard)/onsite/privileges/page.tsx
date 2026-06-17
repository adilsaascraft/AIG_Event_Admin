"use client";

import { useParams } from "next/navigation";
import PrivilegeClient from '@/components/clients/onsite/PrivilegeClient'

export default function PrivilegePage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <PrivilegeClient eventId={eventId} />
    </div>
  );
}

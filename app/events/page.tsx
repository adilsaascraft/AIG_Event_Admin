// app/(dashboard)/events/page.tsx
"use client"

import useSWR from "swr"
import EventsPageClient from "@/components/clients/EventsPageClient"
import { fetcher } from "@/lib/fetcher"
import { EventType } from "@/types/event"

export default function EventsPage() {
  const { data } = useSWR<{ success: boolean; events: EventType[] }>(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/my-events`,
    fetcher,
    {
      revalidateOnFocus: true,   // refetch on tab focus
      dedupingInterval: 60000,   // cache for 60s
    }
  )

  // Extract events from API response
  const events = data?.success ? data.events : []

  return <EventsPageClient initialEvents={events} />
}

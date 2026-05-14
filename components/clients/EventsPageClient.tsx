"use client";

import { useState } from "react";
import Image from "next/image";
import { FaSearch } from "react-icons/fa";
import useSWR from "swr";
import EventCardSkeleton from "@/components/EventCardSkeleton";
import EventCard from "@/components/EventCard";
import { EventType } from "@/types/event";
import { fetcher } from "@/lib/fetcher";

// --- Tabs ---
const tabs = ["Upcoming", "Live", "Past", "All"];

type ApiResponse = {
  success: boolean;
  events: EventType[];
  user: { name: string };
};

export default function EventsPageClient({
  initialEvents,
  initialUser,
}: {
  initialEvents: EventType[];
  initialUser?: { name: string };
}) {
  const API_URL =
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/my-events`;
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // ✅ Fetch events with SWR
    const { data, isLoading } = useSWR<ApiResponse, any>(API_URL, fetcher, {
      fallbackData: {
        success: true,
        events: initialEvents,
        user: initialUser ?? { name: "User" },
      },
    });

  // Ensure events is always an array
  const events: EventType[] = data?.success ? data.events : [];
  const userName = data?.user?.name || "User";


  // --- 🔥 GROUP EVENTS (for "All" tab)
  const groupedEvents = {
    Upcoming: [] as EventType[],
    Live: [] as EventType[],
    Past: [] as EventType[],
  };

  events.forEach((event) => {
    if (groupedEvents[event.dynamicStatus]) {
      groupedEvents[event.dynamicStatus].push(event);
    }
  });

  // --- 🔥 SORT INSIDE GROUP (latest first)
  const now = Date.now();

  Object.keys(groupedEvents).forEach((key) => {
    groupedEvents[key as keyof typeof groupedEvents].sort((a, b) => {
      const aTime = new Date(a.startDateTime).getTime();
      const bTime = new Date(b.startDateTime).getTime();

      if (key === "Upcoming") {
        // ✅ only future events → nearest first
        return aTime - bTime;
      }

      if (key === "Past") {
        // ✅ latest past first
        return bTime - aTime;
      }

      if (key === "Live") {
        // optional: closest to now
        return Math.abs(aTime - now) - Math.abs(bTime - now);
      }

      return 0;
    });
  });

  const filteredByTab =
    activeTab === "All"
      ? events
      : groupedEvents[activeTab as keyof typeof groupedEvents];

  // --- 🔍 Multi-field search (unchanged)
  const filteredEvents = filteredByTab.filter((event) => {
    const q = search.toLowerCase();

    return (
      event.eventName?.toLowerCase().includes(q) ||
      event.venueName?.venueName?.toLowerCase().includes(q) ||
      event.organizer?.organizerName?.toLowerCase().includes(q) ||
      event.department?.departmentName?.toLowerCase().includes(q)
    );
  });

  // Pagination (unchanged)
  const paginatedEvents = filteredEvents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);

  return (
    <>
      {/* Header */}
      <div className="flex justify-center items-center bg-sky-100 space-x-2 p-4 mb-4">
        <h1 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold">
          Welcome to your dashboard,{' '}
          <span className="text-sky-800 hover:text-sky-900">{userName}!</span>
        </h1>
      </div>

      <div className="p-4 bg-background text-foreground">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Your Events</h2>
        </div>

        {/* Tabs */}
        <div className="flex gap-6 mb-4 text-sm text-gray-600 border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab)
                setCurrentPage(1)
              }}
              className={`pb-2 border-b-2 transition-colors duration-200 cursor-pointer ${
                tab === activeTab
                  ? 'border-[#035D8A] text-[#035D8A] font-semibold'
                  : 'border-transparent dark:hover:text-foreground hover:text-black'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-[300px] mb-4">
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-100 transition-colors duration-200"
          />
        </div>

        {/* Events / Skeleton */}
        {isLoading ? (
          <div className="flex flex-col gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <EventCardSkeleton key={i} />
            ))}
          </div>
        ) : activeTab === 'All' ? (
          ['Live', 'Upcoming', 'Past'].map((status) => {
            const events = groupedEvents[status as keyof typeof groupedEvents]

            // 🔍 Apply search inside grouped events
            const searchedEvents = events.filter((event) => {
              const q = search.toLowerCase()

              return (
                event.eventName?.toLowerCase().includes(q) ||
                event.venueName?.venueName?.toLowerCase().includes(q) ||
                event.organizer?.organizerName?.toLowerCase().includes(q) ||
                event.department?.departmentName?.toLowerCase().includes(q)
              )
            })

            if (!searchedEvents.length) return null

            return (
              <div key={status} className="mb-8">
                <h2 className="text-xl font-bold mb-4 text-sky-800">
                  {status} Events
                </h2>

                <div className="flex flex-col gap-4">
                  {searchedEvents.map((event) => (
                    <EventCard key={event._id} event={event} />
                  ))}
                </div>
              </div>
            )
          })
        ) : filteredEvents.length > 0 ? (
          <div className="flex flex-col gap-4">
            {paginatedEvents.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center min-h-[30vh] w-full border border-gray-300 p-4 rounded">
            <div className="text-center">
              <Image
                src="https://res.cloudinary.com/dr5kn8993/image/upload/v1752307409/AIG_Event_Software/icons/not-found.png"
                alt="Not Found Icon"
                width={150}
                height={150}
                className="mx-auto mb-4"
              />
              <h3 className="text-xl font-semibold mb-2">No Results Found</h3>
              <p className="text-base text-gray-600">
                We could not find anything matching your search criteria.
              </p>
            </div>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-6 space-x-2">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-3 py-1 border rounded transition-colors duration-200 ${
                  currentPage === i + 1
                    ? 'bg-[#035D8A] text-white'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

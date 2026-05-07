"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import useSWR from "swr";

import { fetcher } from "@/lib/fetcher";

import { useEventPermissionStore } from "@/stores/useEventPermissionStore";

import Sidebar from "@/components/Sidebar";
import DashboardNavbar from "@/components/DashboardNavbar";
import MobileNavbar from "@/components/MobileNavbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams<{
    eventId: string;
  }>();

  const eventId = params?.eventId;

  const {
    setPermissions,
    clearPermissions,
    eventId: cachedEventId,
  } = useEventPermissionStore();

  /* =========================================
   * CLEAR STALE PERMISSIONS
   * ========================================= */

  useEffect(() => {
    if (
      cachedEventId &&
      cachedEventId !== eventId
    ) {
      clearPermissions();
    }
  }, [
    eventId,
    cachedEventId,
    clearPermissions,
  ]);

  /* =========================================
   * FETCH EVENT PERMISSIONS
   * ========================================= */

  const { data } = useSWR(
    eventId &&
      cachedEventId !== eventId
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/my-events/${eventId}`
      : null,
    fetcher
  );

  /* =========================================
   * CACHE PERMISSIONS GLOBALLY
   * ========================================= */

  useEffect(() => {
    if (data?.modules && eventId) {
      setPermissions(
        eventId,
        data.modules
      );
    }
  }, [
    data,
    eventId,
    setPermissions,
  ]);

  /* =========================================
   * LAYOUT
   * ========================================= */

  return (
    <div className="min-h-screen bg-background">
      {/* =========================================
       * TOP NAVBAR
       * ========================================= */}

      <div className="sticky top-0 z-50 w-full bg-gradient-to-r from-[#0A0E80] via-[#0E3C96] to-[#75a8f2] shadow-md">
        <DashboardNavbar />
      </div>

      {/* =========================================
       * MOBILE NAVBAR
       * ========================================= */}

      <div className="sticky top-[56px] z-40 block lg:hidden">
        <MobileNavbar />
      </div>

      {/* =========================================
       * MAIN LAYOUT
       * ========================================= */}

      <div className="flex">
        {/* =========================================
         * FIXED SIDEBAR
         * ========================================= */}

        <aside
          className="fixed left-0 top-14 z-30 hidden border-r bg-background lg:block"
          style={{
            width: 280,
            height: "calc(100vh - 56px)",
          }}
        >
          <Sidebar />
        </aside>

        {/* =========================================
         * PAGE CONTENT
         * ========================================= */}

        <main className="min-w-0 flex-1 overflow-x-hidden lg:ml-[280px]">
          <div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}





// Old layout 
// "use client";

// import { useEffect } from "react";
// import { useParams } from "next/navigation";
// import useSWR from "swr";

// import { fetcher } from "@/lib/fetcher";
// import { useEventPermissionStore } from "@/stores/useEventPermissionStore";

// import Sidebar from "@/components/Sidebar";
// import DashboardNavbar from "@/components/DashboardNavbar";
// import MobileNavbar from "@/components/MobileNavbar";
// import { useBreakpoint } from "@/hooks/useDevice";

// export default function DashboardLayout({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   const params = useParams<{ eventId: string }>();
//   const eventId = params?.eventId;

//   const breakpoint = useBreakpoint();
//   const isDesktop =
//     breakpoint === "xl" || breakpoint === "xl2" || breakpoint === "2xl";

//   const {
//     setPermissions,
//     clearPermissions,
//     eventId: cachedEventId,
//   } = useEventPermissionStore();

//   /**
//    * 🔄 CLEAR permissions when event changes
//    * This prevents stale permissions from previous event
//    */
//   useEffect(() => {
//     if (cachedEventId && cachedEventId !== eventId) {
//       clearPermissions();
//     }
//   }, [eventId, cachedEventId, clearPermissions]);

//   // 🔐 Fetch permissions ONCE per event
//   const { data } = useSWR(
//     eventId && cachedEventId !== eventId
//       ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/my-events/${eventId}`
//       : null,
//     fetcher
//   );

//   // 🧠 Cache permissions globally
//   useEffect(() => {
//     if (data?.modules && eventId) {
//       setPermissions(eventId, data.modules);
//     }
//   }, [data, eventId, setPermissions]);

//   return (
//     <>
//       {/* Navbar */}
//       <div className="w-full text-white bg-gradient-to-r from-[#0A0E80] via-[#0E3C96] to-[#75a8f2] shadow-md sticky top-0 z-50">
//         <DashboardNavbar />
//       </div>

//       {!isDesktop && <MobileNavbar />}

//       <div className="flex min-h-screen">
//         {isDesktop && (
//           <div className="w-auto">
//             <Sidebar />
//           </div>
//         )}

//         <div className="flex-1 overflow-y-auto">{children}</div>
//       </div>
//     </>
//   );
// }

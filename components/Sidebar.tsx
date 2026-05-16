'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useParams, usePathname } from 'next/navigation';
import useSWR from 'swr';

import { Input } from '@/components/ui/input';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

import { Search } from 'lucide-react';

import { cn } from '@/lib/utils';
import { fetcher } from '@/lib/fetcher';

import sideTabs from '@/components/SidebarSections';
import { MODULE_TO_BASEURL_MAP } from '@/lib/moduleSidebarMap';

export default function Sidebar() {
  const pathname = usePathname();
  const params = useParams<{ eventId: string }>();

  const eventId = params?.eventId;

  const [search, setSearch] = useState('');
  const [expandedAccordion, setExpandedAccordion] = useState('');

  // -----------------------------------
  // Current Route
  // -----------------------------------

  const pathParts = pathname.split('/');

  const currentBaseRoute = pathParts[3] || '';
  const currentSubRoute = pathParts[4] || '';

  // -----------------------------------
  // Fetch Modules
  // -----------------------------------

  const { data, isLoading } = useSWR(
    eventId
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/my-events/${eventId}`
      : null,
    fetcher
  );

  const modules = data?.modules ?? {};

  // -----------------------------------
  // Filter Tabs by Permission + Search
  // -----------------------------------

  const filteredTabs = useMemo(() => {
    // Tabs without permission check
    const alwaysVisibleTabs = ['Home', 'Dashboard'];

    // Module filtering
    const moduleFiltered = sideTabs.filter(tab => {
      // Always show Home & Dashboard
      if (alwaysVisibleTabs.includes(tab.name)) {
        return true;
      }

      const controllingModule = Object.entries(
        MODULE_TO_BASEURL_MAP
      ).find(([, baseUrls]) =>
        baseUrls.includes(tab.baseUrl)
      )?.[0];

      if (!controllingModule) return false;

      return modules[controllingModule] === true;
    });

    // No search
    if (!search.trim()) {
      return moduleFiltered;
    }

    // Search filtering
    return moduleFiltered
      .map(tab => {
        const matchedMainTab = tab.name
          .toLowerCase()
          .includes(search.toLowerCase());

        const matchedSubtabs = tab.subtabs.filter(subtab =>
          subtab.name
            .toLowerCase()
            .includes(search.toLowerCase())
        );

        // Full accordion if main matched
        if (matchedMainTab) {
          return tab;
        }

        // Only matching subtabs
        return {
          ...tab,
          subtabs: matchedSubtabs,
        };
      })
      .filter(
        tab =>
          tab.name
            .toLowerCase()
            .includes(search.toLowerCase()) ||
          tab.subtabs.length > 0
      );
  }, [modules, search]);

  // -----------------------------------
  // Separate Simple & Accordion Tabs
  // -----------------------------------

  const simpleTabs = filteredTabs.filter(
    tab => tab.subtabs.length === 0
  );

  const accordionTabs = filteredTabs.filter(
    tab => tab.subtabs.length > 0
  );

  // -----------------------------------
  // Auto Expand Active Accordion
  // -----------------------------------

  useEffect(() => {
    // Only auto-expand during search
    if (!search.trim()) {
      setExpandedAccordion('');
      return;
    }

    const matchedAccordion = accordionTabs.find(tab => {
      const mainMatched = tab.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const subMatched = tab.subtabs.some(sub =>
        sub.name
          .toLowerCase()
          .includes(search.toLowerCase())
      );

      return mainMatched || subMatched;
    });

    if (matchedAccordion) {
      setExpandedAccordion(matchedAccordion.name);
    }
  }, [search, accordionTabs]);

  // -----------------------------------
  // Loading
  // -----------------------------------

  if (isLoading && eventId) {
  return (
    <div className="w-[280px] border-r bg-white flex justify-center pt-20">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-sky-600 border-t-transparent" />
    </div>
  );
}

  return (
    <aside className="w-[280px] border-r bg-gray-50/50 h-screen overflow-y-auto custom-scrollbar">
      <div className="p-4 mb-24">
        {/* ----------------------------------- */}
        {/* Heading */}
        {/* ----------------------------------- */}

        <h2 className="text-lg font-semibold text-sky-900 mb-4">
          Event Panel
        </h2>

        {/* ----------------------------------- */}
        {/* Search */}
        {/* ----------------------------------- */}

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            placeholder="Search menu..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="h-9 pl-9 bg-white"
          />
        </div>

        {/* ----------------------------------- */}
        {/* Simple Tabs */}
        {/* ----------------------------------- */}

        <div className="space-y-2 mb-3">
          {simpleTabs.map(tab => {
            const href = tab.baseUrl
              ? `/events/${eventId}/${tab.baseUrl}`
              : '/events';

            const isActive =
              tab.baseUrl === ''
                ? pathname === '/events'
                : currentBaseRoute === tab.baseUrl;

            return (
              <Link
                key={tab.name}
                href={href}
                className={cn(
                  'flex items-center gap-3 rounded-xl border bg-white px-4 py-3 transition-all',
                  isActive
                    ? 'bg-sky-100 text-sky-900 border-sky-200'
                    : 'hover:bg-gray-100 text-gray-700'
                )}
              >
                <tab.icon
                  className={cn(
                    'h-5 w-5',
                    isActive
                      ? 'text-sky-700'
                      : 'text-gray-500'
                  )}
                />

                <span className="font-medium">
                  {tab.name}
                </span>
              </Link>
            );
          })}
        </div>

        {/* ----------------------------------- */}
        {/* Accordion Tabs */}
        {/* ----------------------------------- */}

        <Accordion
          type="single"
          collapsible
          value={search.trim() ? expandedAccordion : undefined}
          defaultValue={
            !search.trim()
              ? accordionTabs.find(
                tab => tab.baseUrl === currentBaseRoute
              )?.name
              : undefined
          }
          onValueChange={value => {
            // Allow manual interaction only when NOT searching
            if (!search.trim()) {
              setExpandedAccordion(value);
            }
          }}
          className="space-y-2"
        >
          {accordionTabs.map(tab => (
            <AccordionItem
              key={tab.name}
              value={tab.name}
              className="border rounded-xl px-2 bg-white"
            >
              <AccordionTrigger className="hover:no-underline py-2">
                <div
                  className={cn(
                    'flex items-center gap-3 w-full rounded-lg px-2 py-2 transition-all',
                    currentBaseRoute === tab.baseUrl
                      ? 'bg-sky-100 text-sky-900'
                      : 'text-gray-700 hover:bg-gray-100'
                  )}
                >
                  <tab.icon
                    className={cn(
                      'h-5 w-5',
                      currentBaseRoute === tab.baseUrl
                        ? 'text-sky-700'
                        : 'text-gray-500'
                    )}
                  />

                  <span className="font-medium">
                    {tab.name}
                  </span>
                </div>
              </AccordionTrigger>

              <AccordionContent>
                <div className="ml-6 border-l border-gray-200 pl-3 space-y-1 pb-2">
                  {tab.subtabs.map(subtab => {
                    const slug = subtab.name
                      .toLowerCase()
                      .replace(/\s+/g, '-');

                    const href = `/events/${eventId}/${tab.baseUrl}/${slug}`;

                    const isActive =
                      currentBaseRoute === tab.baseUrl &&
                      currentSubRoute === slug;

                    return (
                      <Link
                        key={subtab.name}
                        href={href}
                        className={cn(
                          'group relative flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-all',
                          isActive
                            ? 'bg-sky-50 text-sky-900 font-medium'
                            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                        )}
                      >
                        {/* Active Indicator */}

                        <span
                          className={cn(
                            'absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full transition-all',
                            isActive
                              ? 'bg-sky-600 opacity-100'
                              : 'opacity-0 group-hover:opacity-40 bg-gray-400'
                          )}
                        />

                        <subtab.icon className="h-4 w-4" />

                        <span>{subtab.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </aside>
  );
}



// Old  Sidebar
// 'use client';

// import { usePathname, useParams } from 'next/navigation';
// import Link from 'next/link';
// import { useMemo, useState } from 'react';
// import useSWR from 'swr';
// import { cn } from '@/lib/utils';
// import { ChevronLeft, ChevronRight } from 'lucide-react';

// import sideTabs from '@/components/SidebarSections';
// import { fetcher } from '@/lib/fetcher';
// import { MODULE_TO_BASEURL_MAP } from '@/lib/moduleSidebarMap';

// export default function Sidebar() {
//   const pathname = usePathname();
//   const params = useParams<{ eventId: string }>();
//   const [isSubtabCollapsed, setIsSubtabCollapsed] = useState(false);

//   // ✅ eventId from params (CORRECT WAY)
//   const eventId = params?.eventId;

//   // -----------------------------
//   // Extract route + subroute
//   // /events/:eventId/registration/summary
//   // -----------------------------
//   const pathParts = pathname.split('/');
//   const routeSegment = pathParts[3]; // registration
//   const subtabSlug = pathParts[4];    // summary

//   // -----------------------------
//   // Fetch EventAdmin permissions
//   // -----------------------------

//   const { data, isLoading, mutate } = useSWR(
//     `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/my-events/${eventId}`,
//     fetcher
//   );

//   const modules = data?.modules ?? {};

//   // -----------------------------
//   // Filter sidebar tabs by modules
//   // -----------------------------
//   const filteredSideTabs = useMemo(() => {
//     if (!data) return [];

//     return sideTabs.filter(tab => {
//       const controllingModule = Object.entries(MODULE_TO_BASEURL_MAP).find(
//         ([, baseUrls]) => baseUrls.includes(tab.baseUrl)
//       )?.[0];

//       if (!controllingModule) return false;

//       return modules[controllingModule] === true;
//     });
//   }, [data, modules]);

//   // -----------------------------
//   // Active tab & subtab
//   // -----------------------------
//   const { activeTab, activeSubtab } = useMemo(() => {
//     const currentTab = filteredSideTabs.find(
//       tab => tab.baseUrl === routeSegment
//     );

//     return {
//       activeTab: currentTab?.name ?? '',
//       activeSubtab: subtabSlug?.replace(/-/g, ' ') ?? '',
//     };
//   }, [filteredSideTabs, routeSegment, subtabSlug]);

//   // -----------------------------
//   // Loading state
//   // -----------------------------
//   if (isLoading) {
//   return (
//     <div className="flex min-h-full p-3 w-[105px] bg-blue-100 border-r flex items-center justify-center">
//       <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
//     </div>
//   );
// }


//   return (
//     <div className="flex min-h-full">
//       {/* ================= MAIN TABS ================= */}
//       <div className="w-[120px] bg-blue-100 border-r border-gray-300">
//         <div className="flex flex-col items-center py-4 space-y-3">
//           {filteredSideTabs.map(tab => {
//             const firstSub = tab.subtabs[0];
//             const slug = firstSub
//               ? firstSub.name.toLowerCase().replace(/\s+/g, '-')
//               : '';

//             const href = firstSub
//               ? `/events/${eventId}/${tab.baseUrl}/${slug}`
//               : `/events/${eventId}/${tab.baseUrl}`;

//             return (
//               <Link
//                 key={tab.name}
//                 href={href}
//                 className={cn(
//                   'w-full py-2 px-1 flex flex-col items-center text-xs hover:bg-gray-300 border-l-[3px]',
//                   activeTab === tab.name
//                     ? 'bg-white text-sky-800 font-semibold border-sky-800'
//                     : 'text-black border-transparent'
//                 )}
//                 title={tab.name}
//               >
//                 <tab.icon className="h-5 w-5 mb-1" />
//                 {tab.name}
//               </Link>
//             );
//           })}
//         </div>
//       </div>

//       {/* ================= SUBTABS ================= */}
//       {activeTab &&
//         (filteredSideTabs.find(tab => tab.name === activeTab)?.subtabs.length ??
//           0) > 0 && (
//           <div
//             className={cn(
//               'relative transition-all duration-300 bg-blue-100 border-0 border-gray-100',
//               isSubtabCollapsed ? 'w-[0px]' : 'w-[200px] p-3'
//             )}
//           >
//             <button
//               onClick={() => setIsSubtabCollapsed(!isSubtabCollapsed)}
//               className="absolute -right-3 top-0 p-1 z-10 bg-blue-100 rounded-full"
//               title={isSubtabCollapsed ? 'Expand' : 'Collapse'}
//             >
//               {isSubtabCollapsed ? (
//                 <ChevronRight size={20} />
//               ) : (
//                 <ChevronLeft size={20} />
//               )}
//             </button>

//             {!isSubtabCollapsed && (
//               <>
//                 <h2 className="text-sm font-semibold text-sky-900 mb-2">
//                   {activeTab}
//                 </h2>

//                 <ul className="space-y-1">
//                   {filteredSideTabs
//                     .find(tab => tab.name === activeTab)
//                     ?.subtabs.map(subtab => {
//                       const slug = subtab.name
//                         .toLowerCase()
//                         .replace(/\s+/g, '-');

//                       const href = `/events/${eventId}/${
//                         filteredSideTabs.find(tab => tab.name === activeTab)!
//                           .baseUrl
//                       }/${slug}`;

//                       return (
//                         <li key={subtab.name}>
//                           <Link
//                             href={href}
//                             className={cn(
//                               'flex items-center gap-2 w-full px-3 py-2 rounded text-sm hover:bg-gray-300 border-l-[3px]',
//                               activeSubtab.toLowerCase() ===
//                                 subtab.name.toLowerCase()
//                                 ? 'bg-white font-medium text-blue-900 border-sky-800'
//                                 : 'text-gray-800 border-transparent'
//                             )}
//                           >
//                             <subtab.icon className="h-4 w-4" />
//                             {subtab.name}
//                           </Link>
//                         </li>
//                       );
//                     })}
//                 </ul>
//               </>
//             )}
//           </div>
//         )}
//     </div>
//   );
// }

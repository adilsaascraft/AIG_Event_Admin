'use client';

import { usePathname, useParams } from 'next/navigation';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import useSWR from 'swr';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import sideTabs from '@/components/SidebarSections';
import { fetcher } from '@/lib/fetcher';
import { MODULE_TO_BASEURL_MAP } from '@/lib/moduleSidebarMap';

export default function Sidebar() {
  const pathname = usePathname();
  const params = useParams<{ eventId: string }>();
  const [isSubtabCollapsed, setIsSubtabCollapsed] = useState(false);

  // ✅ eventId from params (CORRECT WAY)
  const eventId = params?.eventId;

  // -----------------------------
  // Extract route + subroute
  // /events/:eventId/registration/summary
  // -----------------------------
  const pathParts = pathname.split('/');
  const routeSegment = pathParts[3]; // registration
  const subtabSlug = pathParts[4];    // summary

  // -----------------------------
  // Fetch EventAdmin permissions
  // -----------------------------

  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/my-events/${eventId}`,
    fetcher
  );

  const modules = data?.modules ?? {};

  // -----------------------------
  // Filter sidebar tabs by modules
  // -----------------------------
  const filteredSideTabs = useMemo(() => {
    if (!data) return [];

    return sideTabs.filter(tab => {
      const controllingModule = Object.entries(MODULE_TO_BASEURL_MAP).find(
        ([, baseUrls]) => baseUrls.includes(tab.baseUrl)
      )?.[0];

      if (!controllingModule) return false;

      return modules[controllingModule] === true;
    });
  }, [data, modules]);

  // -----------------------------
  // Active tab & subtab
  // -----------------------------
  const { activeTab, activeSubtab } = useMemo(() => {
    const currentTab = filteredSideTabs.find(
      tab => tab.baseUrl === routeSegment
    );

    return {
      activeTab: currentTab?.name ?? '',
      activeSubtab: subtabSlug?.replace(/-/g, ' ') ?? '',
    };
  }, [filteredSideTabs, routeSegment, subtabSlug]);

  // -----------------------------
  // Loading state
  // -----------------------------
  if (isLoading) {
  return (
    <div className="flex min-h-full p-3 w-[105px] bg-blue-100 border-r flex items-center justify-center">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
    </div>
  );
}


  return (
    <div className="flex min-h-full">
      {/* ================= MAIN TABS ================= */}
      <div className="w-[120px] bg-blue-100 border-r border-gray-300">
        <div className="flex flex-col items-center py-4 space-y-3">
          {filteredSideTabs.map(tab => {
            const firstSub = tab.subtabs[0];
            const slug = firstSub
              ? firstSub.name.toLowerCase().replace(/\s+/g, '-')
              : '';

            const href = firstSub
              ? `/events/${eventId}/${tab.baseUrl}/${slug}`
              : `/events/${eventId}/${tab.baseUrl}`;

            return (
              <Link
                key={tab.name}
                href={href}
                className={cn(
                  'w-full py-2 px-1 flex flex-col items-center text-xs hover:bg-gray-300 border-l-[3px]',
                  activeTab === tab.name
                    ? 'bg-white text-sky-800 font-semibold border-sky-800'
                    : 'text-black border-transparent'
                )}
                title={tab.name}
              >
                <tab.icon className="h-5 w-5 mb-1" />
                {tab.name}
              </Link>
            );
          })}
        </div>
      </div>

      {/* ================= SUBTABS ================= */}
      {activeTab &&
        (filteredSideTabs.find(tab => tab.name === activeTab)?.subtabs.length ??
          0) > 0 && (
          <div
            className={cn(
              'relative transition-all duration-300 bg-blue-100 border-0 border-gray-100',
              isSubtabCollapsed ? 'w-[0px]' : 'w-[200px] p-3'
            )}
          >
            <button
              onClick={() => setIsSubtabCollapsed(!isSubtabCollapsed)}
              className="absolute -right-3 top-0 p-1 z-10 bg-blue-100 rounded-full"
              title={isSubtabCollapsed ? 'Expand' : 'Collapse'}
            >
              {isSubtabCollapsed ? (
                <ChevronRight size={20} />
              ) : (
                <ChevronLeft size={20} />
              )}
            </button>

            {!isSubtabCollapsed && (
              <>
                <h2 className="text-sm font-semibold text-sky-900 mb-2">
                  {activeTab}
                </h2>

                <ul className="space-y-1">
                  {filteredSideTabs
                    .find(tab => tab.name === activeTab)
                    ?.subtabs.map(subtab => {
                      const slug = subtab.name
                        .toLowerCase()
                        .replace(/\s+/g, '-');

                      const href = `/events/${eventId}/${
                        filteredSideTabs.find(tab => tab.name === activeTab)!
                          .baseUrl
                      }/${slug}`;

                      return (
                        <li key={subtab.name}>
                          <Link
                            href={href}
                            className={cn(
                              'flex items-center gap-2 w-full px-3 py-2 rounded text-sm hover:bg-gray-300 border-l-[3px]',
                              activeSubtab.toLowerCase() ===
                                subtab.name.toLowerCase()
                                ? 'bg-white font-medium text-blue-900 border-sky-800'
                                : 'text-gray-800 border-transparent'
                            )}
                          >
                            <subtab.icon className="h-4 w-4" />
                            {subtab.name}
                          </Link>
                        </li>
                      );
                    })}
                </ul>
              </>
            )}
          </div>
        )}
    </div>
  );
}

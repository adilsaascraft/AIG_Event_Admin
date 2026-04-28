'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import sideTabs from '@/components/SidebarSections';
import { ChevronDown, X } from 'lucide-react';

export default function MobileNavbar() {
  const pathname = usePathname();
  const params = useParams();
  const eventId = params?.eventId as string;
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const navItems = useMemo(() => sideTabs, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = (item: any) => {
    if (item.subtabs.length === 0) return;
    setOpenMenu((prev) => (prev === item.name ? null : item.name));
  };

  return (
    <>
      {/* 🔹 Top  navbar (below DashboardNavbar) */}
      <div
        ref={dropdownRef}
        className="top-[64px] bg-background border-t border-blue-900 z-[30]"
      >
        <div className="overflow-x-auto no-scrollbar">
          <div className="flex items-start justify-start gap-6 px-4 py-3 min-w-max">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isOpen = openMenu === item.name;

              const isActive =
                isOpen ||
                pathname?.includes(`/${item.baseUrl}`) ||
                item.subtabs.some((sub) =>
                  pathname?.includes(
                    `/${item.baseUrl}/${sub.name
                      .toLowerCase()
                      .replace(/\s+/g, '-')}`
                  )
                );

              const dashboardHref = eventId
                ? `/events/${eventId}/${item.baseUrl}`
                : '#';

              return (
                <div key={item.name} className="relative flex flex-col items-center">
                  {/* 🔸 Icon button */}
                  <div
                    className="flex flex-col items-center cursor-pointer select-none"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggle(item);
                    }}
                  >
                    {item.subtabs.length === 0 ? (
                      <Link href={dashboardHref}>
                        <button
                          className={cn(
                            'flex flex-col items-center justify-center w-14 h-14 rounded-full border transition-all duration-200',
                            isActive
                              ? 'bg-sky-800 text-white border-sky-800'
                              : 'bg-sky-100 text-sky-800 border-sky-200'
                          )}
                        >
                          <Icon size={22} />
                        </button>
                      </Link>
                    ) : (
                      <button
                        className={cn(
                          'flex flex-col items-center justify-center w-14 h-14 rounded-full border transition-all duration-200',
                          isActive
                            ? 'bg-sky-800 text-white border-sky-800'
                            : 'bg-sky-100 text-sky-800 border-sky-200'
                        )}
                      >
                        <Icon size={22} />
                      </button>
                    )}

                    {/* 🔹 Label + Dropdown Icon */}
                    <div
                      className={cn(
                        'mt-1 flex items-center text-xs font-medium',
                        isActive ? 'text-sky-800' : 'text-gray-700'
                      )}
                    >
                      {item.name}
                      {item.subtabs.length > 0 && (
                        <ChevronDown
                          size={12}
                          className={cn(
                            'ml-1 transition-transform',
                            isOpen ? 'rotate-180' : 'rotate-0'
                          )}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 🔹 Bottom drawer submenu */}
      <AnimatePresence>
        {openMenu &&
          (navItems.find((i) => i.name === openMenu)?.subtabs?.length ?? 0) > 0 && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="fixed bottom-0 left-0 w-full bg-white rounded-t-2xl shadow-2xl border-t border-gray-200 z-[1000]"
            >
              <div className="flex justify-between items-center px-5 py-3 border-b border-gray-100">
                <span className="font-semibold text-gray-800">{openMenu}</span>
                <button
                  onClick={() => setOpenMenu(null)}
                  className="p-1 text-gray-500 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>

              <ul className="flex flex-col divide-y divide-gray-100">
                {navItems
                  .find((i) => i.name === openMenu)
                  ?.subtabs.map((sub) => {
                    const SubIcon = sub.icon;
                    const parent = navItems.find((i) => i.name === openMenu);
                    const subPath = eventId
                      ? `/events/${eventId}/${parent?.baseUrl}/${sub.name
                          .toLowerCase()
                          .replace(/\s+/g, '-')}`
                      : '#';
                    const isSubActive = pathname?.includes(subPath);
                    return (
                      <li key={sub.name}>
                        <Link
                          href={subPath}
                          className={cn(
                            'flex items-center gap-3 px-5 py-3 text-sm transition hover:bg-sky-50',
                            isSubActive
                              ? 'text-sky-800 font-medium'
                              : 'text-gray-700'
                          )}
                          onClick={() => setOpenMenu(null)}
                        >
                          <SubIcon size={16} />
                          {sub.name}
                        </Link>
                      </li>
                    );
                  })}
              </ul>
            </motion.div>
          )}
      </AnimatePresence>
    </>
  );
}






// // old

// "use client";

// import { useEffect, useMemo, useRef, useState } from "react";
// import Link from "next/link";
// import { usePathname, useParams } from "next/navigation";
// import { motion } from "framer-motion";
// import { cn } from "@/lib/utils";
// import sideTabs from "@/components/SidebarSections";
// import { ChevronDown } from "lucide-react";

// import {
//   Carousel,
//   CarouselContent,
//   CarouselItem,
//   CarouselNext,
//   CarouselPrevious,
//   type CarouselApi,
// } from "@/components/ui/carousel";

// /* ===================================================== */

// export default function MobileNavbar() {
//   const pathname = usePathname();
//   const params = useParams();
//   const eventId = params?.eventId as string | undefined;

//   const navItems = useMemo(() => sideTabs, []);
//   const [openMenu, setOpenMenu] = useState<string | null>(null);
//   const [underline, setUnderline] = useState({ left: 0, width: 0 });
//   const [dropdownPos, setDropdownPos] = useState({ left: 0, width: 0 });
//   const [api, setApi] = useState<CarouselApi>();

//   const navRef = useRef<HTMLDivElement>(null);
//   const activeRef = useRef<HTMLDivElement | null>(null);

//   /* ---------- Touch device detection ---------- */
//   const isTouchDevice =
//     typeof window !== "undefined" &&
//     window.matchMedia("(hover: none)").matches;

//   /* ---------- Move underline to active ---------- */
//   const moveToActive = () => {
//     if (!activeRef.current) return;
//     updatePosition(activeRef.current);
//   };

//   /* ---------- Auto-scroll + underline lock to ACTIVE PARENT ---------- */
//   useEffect(() => {
//     if (!api || !navRef.current) return;

//     const activeIndex = navItems.findIndex((item) =>
//       pathname === item.baseUrl ||
//       pathname?.includes(`/${item.baseUrl}`) ||
//       item.subtabs.some((sub) =>
//         pathname?.includes(
//           sub.name.toLowerCase().replace(/\s+/g, "-")
//         )
//       )
//     );

//     if (activeIndex < 0) return;

//     api.scrollTo(activeIndex, true);

//     const parentEl = navRef.current.querySelectorAll(
//       "[data-nav-item]"
//     )[activeIndex] as HTMLElement | undefined;

//     if (parentEl) {
//       updatePosition(parentEl);
//     }
//   }, [api, pathname, navItems]);

//   /* ---------- Position underline ---------- */
//   const updatePosition = (el: HTMLElement) => {
//     if (!navRef.current) return;

//     const rect = el.getBoundingClientRect();
//     const parent = navRef.current.getBoundingClientRect();

//     setUnderline({
//       left: rect.left - parent.left,
//       width: rect.width,
//     });

//     setDropdownPos({
//       left: rect.left - parent.left,
//       width: rect.width,
//     });
//   };

//   /* ---------- Build href safely ---------- */
//   const buildHref = (baseUrl: string) => {
//     if (baseUrl === "/events") return "/events";
//     return eventId ? `/events/${eventId}/${baseUrl}` : "#";
//   };

//   return (
//     <div
//       className="sticky top-[64px] z-40 border-b border-sky-100 bg-sky-100"
//       onMouseLeave={() => {
//         if (isTouchDevice) return;
//         setOpenMenu(null);
//         moveToActive();
//       }}
//       onTouchEnd={() => {
//         if (!isTouchDevice) return;
//       }}
//     >
//       {/* ================= NAVBAR ================= */}
//       <div ref={navRef} className="relative py-4 group">
//         <Carousel
//           setApi={setApi}
//           opts={{ align: "start", dragFree: true }}
//           className="w-full px-3 sm:px-6 md:px-36"
//         >
//           {/* LEFT ARROW */}
//           <CarouselPrevious
//             className="
//               hidden md:flex
//               left-3
//               h-6 w-6
//               rounded-full
//               bg-gray-100
//               text-gray-500
//               border border-gray-200
//               shadow-sm
//               opacity-0 group-hover:opacity-100
//               transition-opacity
//               hover:bg-gray-200
//             "
//           />

//           {/* CONTENT */}
//           <CarouselContent className="px-4 md:px-10 gap-8">
//             {navItems.map((item) => {
//               const isActive =
//                 pathname === item.baseUrl ||
//                 pathname?.includes(`/${item.baseUrl}`) ||
//                 item.subtabs.some((sub) =>
//                   pathname?.includes(
//                     sub.name.toLowerCase().replace(/\s+/g, "-")
//                   )
//                 );

//               const href = buildHref(item.baseUrl);

//               return (
//                 <CarouselItem key={item.name} className="basis-auto">
//                   <div
//                     data-nav-item
//                     ref={isActive ? activeRef : null}
//                     onMouseEnter={(e) => {
//                       if (isTouchDevice) return;
//                       setOpenMenu(item.subtabs.length ? item.name : null);
//                       updatePosition(e.currentTarget);
//                     }}
//                     onTouchStart={(e) => {
//                       if (!isTouchDevice) return;
//                       setOpenMenu(item.subtabs.length ? item.name : null);
//                       updatePosition(e.currentTarget);
//                     }}
//                   >
//                     <Magnetic>
//                       {item.subtabs.length === 0 ? (
//                         <Link
//                           href={href}
//                           className={cn(
//                             "text-sm font-bold whitespace-nowrap outline-none",
//                             isActive
//                               ? "text-sky-800"
//                               : "text-gray-700 hover:text-sky-800"
//                           )}
//                         >
//                           {item.name}
//                         </Link>
//                       ) : (
//                         <button
//                           className={cn(
//                             "flex items-center gap-1 text-sm font-bold whitespace-nowrap outline-none",
//                             isActive
//                               ? "text-sky-800"
//                               : "text-gray-700 hover:text-sky-800"
//                           )}
//                         >
//                           {item.name}
//                           <ChevronDown size={14} />
//                         </button>
//                       )}
//                     </Magnetic>
//                   </div>
//                 </CarouselItem>
//               );
//             })}
//           </CarouselContent>

//           {/* RIGHT ARROW */}
//           <CarouselNext
//             className="
//               hidden md:flex
//               right-3
//               h-6 w-6
//               rounded-full
//               bg-gray-100
//               text-gray-500
//               border border-gray-200
//               shadow-sm
//               opacity-0 group-hover:opacity-100
//               transition-opacity
//               hover:bg-gray-200
//             "
//           />
//         </Carousel>

//         {/* 🎨 Animated underline */}
//         <motion.div
//           className="absolute bottom-0 h-[4px] rounded-full
//           bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500"
//           animate={underline}
//           transition={{ type: "spring", stiffness: 240, damping: 30 }}
//         />
//       </div>

//       {/* ================= DROPDOWN ================= */}
//       {openMenu && (
//         <div
//           className="absolute top-full max-w-[90vw]"
//           style={{
//             left: dropdownPos.left,
//             width: dropdownPos.width,
//           }}
//           onMouseEnter={() => {
//             if (isTouchDevice) return;
//             setOpenMenu(openMenu);
//           }}
//           onTouchStart={() => {
//             if (!isTouchDevice) return;
//             setOpenMenu(openMenu);
//           }}
//         >
//           <div className="mt-3 rounded-xl border bg-white shadow-xl p-4 w-xs">
//             <div className="grid grid-cols-1 gap-2">
//               {navItems
//                 .find((i) => i.name === openMenu)
//                 ?.subtabs.map((sub) => {
//                   const parent = navItems.find((i) => i.name === openMenu);
//                   const subPath =
//                     eventId && parent
//                       ? `/events/${eventId}/${parent.baseUrl}/${sub.name
//                           .toLowerCase()
//                           .replace(/\s+/g, "-")}`
//                       : "#";

//                   return (
//                     <Link
//                       key={sub.name}
//                       href={subPath}
//                       onClick={() => {
//                         setOpenMenu(null);
//                         moveToActive();
//                       }}
//                       className="rounded-md px-3 py-2 text-sm font-medium
//                       text-gray-700 hover:bg-sky-50 hover:text-sky-800"
//                     >
//                       {sub.name}
//                     </Link>
//                   );
//                 })}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// /* =====================================================
//    🧲 Magnetic Effect (UNCHANGED)
// ===================================================== */

// function Magnetic({ children }: { children: React.ReactNode }) {
//   const ref = useRef<HTMLDivElement>(null);

//   const onMove = (e: React.MouseEvent) => {
//     const el = ref.current;
//     if (!el) return;

//     const rect = el.getBoundingClientRect();
//     const x = e.clientX - rect.left - rect.width / 2;
//     const y = e.clientY - rect.top - rect.height / 2;

//     el.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
//   };

//   const reset = () => {
//     if (!ref.current) return;
//     ref.current.style.transition =
//       "transform 0.4s cubic-bezier(0.22,1,0.36,1)";
//     ref.current.style.transform = "translate(0,0)";
//   };

//   return (
//     <div
//       ref={ref}
//       onMouseMove={onMove}
//       onMouseLeave={reset}
//       className="transition-transform"
//     >
//       {children}
//     </div>
//   );
// }












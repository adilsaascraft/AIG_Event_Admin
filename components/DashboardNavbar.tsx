"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Edit,
  Eye,
  HelpCircle,
  Mail,
  Phone,
  MapPin,
  MoreVertical,
  LogOut,
} from "lucide-react";

import { api } from "@/lib/api";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

import { mutate as globalMutate } from "swr";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./ui/hover-card";
import { useBreakpoint } from "@/hooks/useDevice";

// ---------------- Utilities ------------------
const getStatusClass = (status: string) =>
  ({
    live: "bg-green-100 text-green-700",
    completed: "bg-blue-100 text-blue-700",
    running: "bg-yellow-100 text-yellow-700",
  }[status?.toLowerCase()] || "bg-gray-100 text-gray-600");

const formatDate = (dateStr: string) => {
  if (!dateStr) return "";
  const [day, month, year] = dateStr.split("/");
  const d = new Date(`${year}-${month}-${day}`);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// ---------------- Component ------------------
export default function DashboardNavbar() {
  const router = useRouter();
  const pathname = usePathname();
  const breakpoint = useBreakpoint();

  const [eventData, setEventData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  // Show dropdown BELOW 1280px (NOT lg 1024px)
  const isDesktop = breakpoint === "xl" || breakpoint === "xl2" || breakpoint === "2xl";
  const showDropdown = !isDesktop;

  const eventId = pathname.split("/")[2];

  // Load event data
  useEffect(() => {
    const load = async () => {
      if (!eventId) return;
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}`
        );
        const json = await res.json();
        if (json.success) {
          setEventData(json.data);
          localStorage.setItem("selectedEvent", JSON.stringify(json.data));
        }
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [eventId]);

  // Logout
  const handleLogout = async () => {
    setLoading(true);
    try {
      await api("/logout", { method: "POST" });
      localStorage.removeItem("token");
      localStorage.removeItem("selectedEvent");
      globalMutate(() => true, undefined, { revalidate: false });
      setLogoutDialogOpen(false);
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <header
      className="
      w-full text-white
      bg-gradient-to-r from-[#0A0E80] via-[#0E3C96] to-[#75a8f2]
      dark:from-[#1a1a1a] dark:via-[#222] dark:to-[#444]
      shadow-md sticky top-0 z-50
      "
    >
      <div className="flex items-center justify-between h-[70px] px-4 sm:px-6">

        {/* -------------- LEFT -------------- */}
        <div className="flex items-center gap-4 sm:gap-6">
          <Link href="/events">
            <Image
              src="https://res.cloudinary.com/dr5kn8993/image/upload/v1751885240/AIG_Event_Software/logo/aig-logo_lfgjea.png"
              width={100}
              height={50}
              loading="eager"
              alt="AIG Hospitals Logo"
              className="cursor-pointer w-[80px] sm:w-[100px]"
            />
          </Link>

          <div className="flex flex-col">
            <div className="flex items-center gap-2 flex-wrap">
              <h2
                className="
                  font-medium truncate
                  max-w-[200px]
                  sm:max-w-[300px]
                  md:max-w-[400px]
                  lg:max-w-[500px]
                  text-sm sm:text-xl
                "
              >
                {eventData?.eventName || "Loading..."}
              </h2>

              {eventData?.dynamicStatus && (
                <span
                  className={`
                    hidden sm:inline px-2 py-1 rounded-full text-xs font-semibold
                    ${getStatusClass(eventData.dynamicStatus)}
                  `}
                >
                  {eventData.dynamicStatus.toUpperCase()}
                </span>
              )}
            </div>

            {eventData && (
              <div className="flex items-center text-xs sm:text-sm text-white/90 gap-2 flex-wrap">
                <span>
                  {`${formatDate(eventData.startDate)} - ${formatDate(eventData.endDate)}`}
                </span>
                <span className="hidden sm:inline">|</span>
                <span className="flex items-center gap-1">
                  <MapPin size={14} />
                  {eventData.venueName?.venueName}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* -------------- RIGHT (Desktop) -------------- */}
        {!showDropdown && (
          <div className="flex items-center gap-4">
            <Link href="#" className="flex items-center gap-2 text-sm hover:underline">
              <Edit size={16} /> Edit Website
            </Link>

            <Link href="#" className="flex items-center gap-2 text-sm hover:underline">
              <Eye size={16} /> Preview
            </Link>

            <HoverCard>
              <HoverCardTrigger>
                <HelpCircle className="cursor-pointer" size={20} />
              </HoverCardTrigger>
              <HoverCardContent className="p-4 w-72 text-sm rounded-md shadow border bg-white dark:bg-gray-800 space-y-3">
                <div className="font-semibold">Need Help?</div>
                <p className="text-gray-600 dark:text-gray-300">
                  Reach out for any assistance:
                </p>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Mail size={16} className="text-blue-600" />
                    <a className="text-blue-600 hover:underline" href="mailto:support@saascraft.studio">
                      support@saascraft.studio
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone size={16} className="text-blue-600" />
                    <a className="text-blue-600 hover:underline" href="tel:+917331131070">
                      +91 73311 31070
                    </a>
                  </div>
                </div>
              </HoverCardContent>
            </HoverCard>

            <button
              onClick={() => setLogoutDialogOpen(true)}
              className="border border-white px-4 py-1 rounded-lg font-semibold hover:bg-white hover:text-sky-800 transition text-sm"
            >
              Logout
            </button>
          </div>
        )}

        {/* -------------- RIGHT (Mobile Dropdown) -------------- */}
        {showDropdown && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 rounded-md hover:bg-white/10">
                <MoreVertical size={22} />
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-48 bg-white">
              <DropdownMenuItem className="gap-2">
                <Edit size={14} /> Edit Website
              </DropdownMenuItem>

              <DropdownMenuItem className="gap-2">
                <Eye size={14} /> Preview
              </DropdownMenuItem>

              <DropdownMenuItem className="gap-2">
                <HelpCircle size={14} /> Help
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              {/* Logout → open dialog */}
              <DropdownMenuItem
                className="gap-2 text-red-600 focus:text-red-600"
                onClick={() => setLogoutDialogOpen(true)}
              >
                <LogOut size={14} /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

      </div>

      {/* ---------------- LOGOUT ALERT DIALOG ---------------- */}
      <AlertDialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to logout? This will end your session.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleLogout}
              disabled={loading}
              className="bg-sky-800 hover:bg-sky-900"
            >
              {loading ? "Logging out..." : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  );
}

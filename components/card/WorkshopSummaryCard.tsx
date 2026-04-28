"use client";

import { useParams } from "next/navigation";
import useSWR from "swr";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FaUsers, FaBookOpen, FaRupeeSign, FaMoneyBillWave, FaGift, FaCalendarAlt } from "react-icons/fa";
import type { ReactNode } from "react";

// 🔥 Combined fetcher for BOTH APIs
const combinedFetcher = async (urls: string[]) => {
  const token = localStorage.getItem("token");
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

  const [workshopRegRes, revenueRes] = await Promise.all([
    fetch(urls[0], { headers }),
    fetch(urls[1], { headers }),
  ]);

  const workshopJson = await workshopRegRes.json();
  const revenueJson = await revenueRes.json();

  return {
    registrations: workshopJson,
    revenue: revenueJson,
  };
};

export default function WorkshopSummaryCard() {
  const { eventId } = useParams();

  const base = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}`;

  // 🚀 Single SWR call for BOTH workshop-registration list + workshop revenue
  const { data, error, isLoading } = useSWR(
    [
      `${base}/workshop-registrations`,
      `${base}/workshop/amount`,
    ],
    combinedFetcher
  );

  if (error)
    return (
      <Card className="border-red-300">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-red-600">
            Workshop Registration Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-500 text-sm">No workshop registration found.</p>
        </CardContent>
      </Card>
    );

  const regData = data?.registrations;       // old workshop list API
  const revenueData = data?.revenue;         // NEW workshop revenue API

  // 🧮 Total Registrations
  const totalRegistrations = regData?.totalRegistrations || 0;

  // 🧮 Extract all workshops
  const allWorkshops =
    regData?.data?.flatMap((reg: any) =>
      reg.workshops.map((ws: any) => ({
        type: ws.workshopIds?.workshopRegistrationType,
        amount: ws.workshopIds?.amount || 0,
      }))
    ) || [];

  // 🧮 Total Workshops
  const totalWorkshops = allWorkshops.length;

  // 🧮 Paid / Free workshop counts
  const paidWorkshops = allWorkshops.filter((w: any) => w.type === "Paid").length;
  const freeWorkshops = allWorkshops.filter((w: any) => w.type === "Free").length;

  // 🧮 REPLACED: revenue from backend (not calculated manually)
  const totalRevenue = revenueData?.totalAmount || 0;  
  const thisMonthRevenue = revenueData?.currentMonthAmount || 0; // (available if needed later)

  return (
    <Card className="hover:shadow-md transition-all">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">
          Workshop Registrations
        </CardTitle>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1 mt-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-md" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1 mt-1">

            <StatBox
              icon={<FaUsers className="text-blue-600 text-xl" />}
              label="Total Registration"
              value={totalRegistrations}
            />

            <StatBox
              icon={<FaBookOpen className="text-purple-600 text-xl" />}
              label="Total Workshop"
              value={totalWorkshops}
            />

            <StatBox
              icon={<FaRupeeSign className="text-green-600 text-xl" />}
              label="Total Revenue (₹)"
              value={totalRevenue.toLocaleString()}
            />
            <StatBox
              icon={<FaCalendarAlt className="text-indigo-600 text-xl" />}
              label="This Month (₹)"
              value={thisMonthRevenue.toLocaleString()}
            />


            <StatBox
              icon={<FaMoneyBillWave className="text-indigo-600 text-xl" />}
              label="Paid Registration"
              value={paidWorkshops}
            />

            <StatBox
              icon={<FaGift className="text-pink-600 text-xl" />}
              label="Free Registration"
              value={freeWorkshops}
            />

          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function StatBox({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center text-center bg-muted/30 rounded-lg p-2">
      <div className="text-xl">{icon}</div>

      <span className="text-sm sm:text-xs text-muted-foreground mt-1">
        {label}
      </span>

      <p className="text-sm font-semibold mt-1">{value}</p>
    </div>
  );
}

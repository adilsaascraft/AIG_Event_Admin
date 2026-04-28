"use client";

import { useParams } from "next/navigation";
import useSWR from "swr";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FaUsers,
  FaRupeeSign,
  FaMale,
  FaFemale,
  FaCalendarAlt
} from "react-icons/fa";

// ✅ Combined fetcher: fetch two endpoints in one SWR call
const combinedFetcher = async (url: string) => {
  const token = localStorage.getItem("token");

  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

  const [accompanyRes, revenueRes] = await Promise.all([
    fetch(url, { headers }),
    fetch(
      url.replace(
        "/accompanies/event-admin/events/",
        "/event-admin/events/"
      ).replace("/paid", "/accompany/amount"),
      { headers }
    ),
  ]);

  if (!accompanyRes.ok) throw new Error("Failed to fetch accompanying data");
  if (!revenueRes.ok) throw new Error("Failed to fetch revenue data");

  const accompanyJson = await accompanyRes.json();
  const revenueJson = await revenueRes.json();

  return {
    accompany: accompanyJson,
    revenue: revenueJson,
  };
};

export default function AccompanyingSummaryCard() {
  const { eventId } = useParams();

  const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/accompanies/event-admin/events/${eventId}/paid`;

  const { data, error, isLoading } = useSWR(apiUrl, combinedFetcher);

  // if (error)
  //   return (
  //     <Card className="border-red-300">
  //       <CardHeader>
  //         <CardTitle className="text-xl font-semibold text-red-600">
  //           Accompanying Registration Summary
  //         </CardTitle>
  //       </CardHeader>
  //       <CardContent>
  //         <p className="text-red-500 text-sm">No accompanying registration found.</p>
  //       </CardContent>
  //     </Card>
  //   );

  // Extract both responses
  const accompanyData = data?.accompany;
  const revenueData = data?.revenue;

  // 🧮 DERIVED METRICS
  const totalAccompanies = accompanyData?.totalAccompanies || 0;

  // NEW: Total revenue from API
  const totalRevenue = revenueData?.totalAmount || 0;

  // NEW: This month revenue
  const thisMonthRevenue = revenueData?.currentMonthAmount || 0;

  // gather all paid accompanies
  const allAccompanies =
    accompanyData?.data?.flatMap((r: any) => r.paidAccompanies || []) || [];

  const maleCount = allAccompanies.filter(
    (a: any) => a.gender?.toLowerCase() === "male"
  ).length;

  const femaleCount = allAccompanies.filter(
    (a: any) => a.gender?.toLowerCase() === "female"
  ).length;

  return (
    <Card className="hover:shadow-md transition-all">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">
          Accompanying Registrations
        </CardTitle>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 mt-1">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-md" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 mt-1">
            {/* Total Registration */}
            <div className="flex flex-col items-center text-center bg-muted/30 rounded-lg p-2">
              <FaUsers className="text-blue-600 text-xl" />
              <span className="text-sm sm:text-xs text-muted-foreground mt-1">
                Total Registration
              </span>
              <p className="text-sm font-semibold mt-1">{totalAccompanies}</p>
            </div>

            {/* Total Revenue */}
            <div className="flex flex-col items-center text-center bg-muted/30 rounded-lg p-2">
              <FaRupeeSign className="text-green-600 text-xl" />
              <span className="text-sm sm:text-xs text-muted-foreground mt-1">
                Total Revenue (₹)
              </span>
              <p className="text-sm font-semibold mt-1">
                {totalRevenue.toLocaleString()}
              </p>
            </div>

            {/* This Month Revenue */}
            <div className="flex flex-col items-center text-center bg-muted/30 rounded-lg p-2">
              <FaCalendarAlt className="text-indigo-600 text-xl" />
              <span className="text-sm sm:text-xs text-muted-foreground mt-1">
                This Month (₹)
              </span>
              <p className="text-sm font-semibold mt-1">
                {thisMonthRevenue.toLocaleString()}
              </p>
            </div>

            {/* Male Count */}
            <div className="flex flex-col items-center text-center bg-muted/30 rounded-lg p-2">
              <FaMale className="text-sky-600 text-xl" />
              <span className="text-sm sm:text-xs text-muted-foreground mt-1">
                Male Accompany
              </span>
              <p className="text-sm font-semibold mt-1">{maleCount}</p>
            </div>

            {/* Female Count */}
            <div className="flex flex-col items-center text-center bg-muted/30 rounded-lg p-2">
              <FaFemale className="text-pink-600 text-xl" />
              <span className="text-sm sm:text-xs text-muted-foreground mt-1">
                Female Accompany
              </span>
              <p className="text-sm font-semibold mt-1">{femaleCount}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

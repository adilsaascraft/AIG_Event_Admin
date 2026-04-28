"use client";

import { useParams } from "next/navigation";
import useSWR from "swr";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FaUsers,
  FaRupeeSign,
  FaCalendarAlt,
  FaMale,
  FaFemale,
} from "react-icons/fa";

// 🔥 Combined fetcher for both APIs
const combinedFetcher = async (urls: string[]) => {
  const token = localStorage.getItem("token");
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

  const [registrationRes, revenueRes] = await Promise.all([
    fetch(urls[0], { headers }),
    fetch(urls[1], { headers }),
  ]);

  const registrationJson = await registrationRes.json();
  const revenueJson = await revenueRes.json();

  return {
    registrations: registrationJson,
    revenue: revenueJson,
  };
};

export default function ConferenceSummaryCard() {
  const { eventId } = useParams();

  const base = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}`;

  const { data, isLoading, error } = useSWR(
    [
      `${base}/registrations`,
      `${base}/event-registration/amount`,
    ],
    combinedFetcher
  );

  if (error)
    return (
      <Card className="border-red-300">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-red-600">
            Conference Registration Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-500 text-sm">No event registration found.</p>
        </CardContent>
      </Card>
    );

  // Extract both responses
  const regData = data?.registrations;
  const revenueData = data?.revenue;

  // Derived metrics
  const totalRegistrations = regData?.totalRegistrations || 0;

  // ✔ Backend revenue
  const totalRevenue = revenueData?.totalAmount || 0;
  const thisMonthRevenue = revenueData?.currentMonthAmount || 0;

  const male =
    regData?.data?.filter((r: any) => r.gender === "Male").length || 0;

  const female =
    regData?.data?.filter((r: any) => r.gender === "Female").length || 0;

  return (
    <Card className="hover:shadow-md transition-all">
      <CardHeader>
        <CardTitle className="text-xl font-semibold flex items-center gap-2">
          <FaUsers className="text-blue-600" /> Conference Registrations
        </CardTitle>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <Skeleton className="h-24 w-full rounded-md" />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1 mt-1">
            {/* Total Registration */}
            <div className="flex flex-col items-center text-center bg-muted/30 rounded-lg p-2">
              <FaUsers className="text-blue-600 text-xl" />
              <span className="text-sm sm:text-xs text-muted-foreground mt-1">
                Total Registration
              </span>
              <p className="text-sm font-semibold mt-1">{totalRegistrations}</p>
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

            {/* Male */}
            <div className="flex flex-col items-center text-center bg-muted/30 rounded-lg p-2">
              <FaMale className="text-sky-600 text-xl" />
              <span className="text-sm sm:text-xs text-muted-foreground mt-1">
                Male Registration
              </span>
              <p className="text-sm font-semibold mt-1">{male}</p>
            </div>

            {/* Female */}
            <div className="flex flex-col items-center text-center bg-muted/30 rounded-lg p-2">
              <FaFemale className="text-pink-600 text-xl" />
              <span className="text-sm sm:text-xs text-muted-foreground mt-1">
                Female Registration
              </span>
              <p className="text-sm font-semibold mt-1">{female}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

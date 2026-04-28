"use client";

import { useParams } from "next/navigation";
import useSWR from "swr";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  FaUsers, 
  FaRupeeSign, 
  FaUser, 
  FaUserPlus, 
  FaUserCircle, 
  FaCalendarAlt
} from "react-icons/fa";

// 🔥 Combined fetcher for BOTH APIs
const combinedFetcher = async (urls: string[]) => {
  const token = localStorage.getItem("token");
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

  const [banquetRegRes, revenueRes] = await Promise.all([
    fetch(urls[0], { headers }),
    fetch(urls[1], { headers }),
  ]);

  const banquetJson = await banquetRegRes.json();
  const revenueJson = await revenueRes.json();

  return {
    registrations: banquetJson,
    revenue: revenueJson,
  };
};

export default function BanquetSummaryCard() {
  const { eventId } = useParams();

  const base = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}`;

  // 🚀 Single SWR call for BOTH banquet registrations + revenue
  const { data, error, isLoading } = useSWR(
    [
      `${process.env.NEXT_PUBLIC_API_URL}/api/banquet-registrations/event-admin/events/${eventId}/paid`,
      `${base}/banquet/amount`,
    ],
    combinedFetcher
  );

  if (error)
    return (
      <Card className="border-red-300">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-red-600">
            Banquet Registration Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-500 text-sm">No banquet registration found.</p>
        </CardContent>
      </Card>
    );

  const regData = data?.registrations;
  const revenueData = data?.revenue;

  // 🧮 Total Registrations
  const totalRegistrations = regData?.totalBanquetRegistrations || 0;

  // 🧮 Backend Revenue Values (replacing manual calculation)
  const totalRevenue = revenueData?.totalAmount || 0;

  // (available when needed)
  const thisMonthRevenue = revenueData?.currentMonthAmount || 0;

  // Count types
  let selfCount = 0;
  let accompanyCount = 0;
  let otherCount = 0;

  regData?.data?.forEach((reg: any) => {
    (reg.paidBanquets || []).forEach((p: any) => {
      if (p.userId) selfCount++;
      else if (p.accompanyParentId || p.accompanyDetails) accompanyCount++;
      else if (p.otherName) otherCount++;
    });
  });

  return (
    <Card className="hover:shadow-md transition-all">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">
          Banquet Registrations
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

            {/* Total Registrations */}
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
            

            {/* Self Count */}
            <div className="flex flex-col items-center text-center bg-muted/30 rounded-lg p-2">
              <FaUser className="text-sky-600 text-xl" />
              <span className="text-sm sm:text-xs text-muted-foreground mt-1">
                Self (User)
              </span>
              <p className="text-sm font-semibold mt-1">{selfCount}</p>
            </div>

            {/* Accompany Count */}
            <div className="flex flex-col items-center text-center bg-muted/30 rounded-lg p-2">
              <FaUserPlus className="text-purple-600 text-xl" />
              <span className="text-sm sm:text-xs text-muted-foreground mt-1">
                Accompany
              </span>
              <p className="text-sm font-semibold mt-1">{accompanyCount}</p>
            </div>

            {/* Other Count */}
            <div className="flex flex-col items-center text-center bg-muted/30 rounded-lg p-2 col-span-2 sm:col-span-1">
              <FaUserCircle className="text-pink-600 text-xl" />
              <span className="text-sm sm:text-xs text-muted-foreground mt-1">
                Other
              </span>
              <p className="text-sm font-semibold mt-1">{otherCount}</p>
            </div>

          </div>
        )}
      </CardContent>
    </Card>
  );
}

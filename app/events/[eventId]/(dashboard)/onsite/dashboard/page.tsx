'use client'

import useSWR from 'swr'
import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'

import { Card, CardContent } from '@/components/ui/card'

import BadgeOverviewCard from '@/components/summary/BadgeOverviewCard'
import SourceBreakdownCard from '@/components/summary/SourceBreakdownCard'
import ProfileBreakdownCard from '@/components/summary/ProfileBreakdownCard'
import RecentPrintActivity from '@/components/summary/RecentPrintActivity'
import BadgeProfilePieChart from '@/components/summary/BadgeProfilePieChart'
import PrintStatusChart from '@/components/summary/PrintStatusChart'
import PrintingTrendChart from '@/components/summary/PrintingTrendChart'
import TopReprintedBadges from '@/components/summary/TopReprintedBadges'

import { buildBadgeSummary } from '@/components/summary/summary-utils'
import { Badge } from '@/components/summary/types'

import SummaryCards from '@/components/scan-summary/SummaryCards'
import ScanTypeChart from '@/components/scan-summary/ScanTypeChart'
import TopVisitorsTable from '@/components/scan-summary/TopVisitorsTable'
import RecentActivity from '@/components/scan-summary/RecentActivity'
import HourlyTrendChart from '@/components/scan-summary/HourlyTrendChart'
import BadgeCategoryChart from '@/components/scan-summary/BadgeCategoryChart'
import TopScanTypes from '@/components/scan-summary/TopScanTypes'
import RegistrationTypeChart from '@/components/scan-summary/RegistrationTypeChart'
import SponsorBreakdownChart from '@/components/scan-summary/SponsorBreakdownChart'
import ScanModeChart from '@/components/scan-summary/ScanModeChart'
import StateWiseTable from '@/components/scan-summary/StateWiseTable'
import ReEntryAnalytics from '@/components/scan-summary/ReEntryAnalytics'

import { fetcher } from '@/lib/fetcher'
import { getScanSummary } from '@/components/scan-summary/scanSummary.service'

interface BadgesResponse {
success: boolean
total: number
data: Badge[]
}

function SummarySkeleton() {
return ( <div className="space-y-6"> <div className="grid gap-4 lg:grid-cols-3">
{[1, 2, 3].map((item) => ( <Card key={item}> <CardContent className="h-[300px] animate-pulse" /> </Card>
))} </div>


  <Card>
    <CardContent className="h-[220px] animate-pulse" />
  </Card>

  <div className="grid gap-4 lg:grid-cols-2">
    <Card>
      <CardContent className="h-[400px] animate-pulse" />
    </Card>

    <Card>
      <CardContent className="h-[400px] animate-pulse" />
    </Card>
  </div>

  <Card>
    <CardContent className="h-[450px] animate-pulse" />
  </Card>

  <Card>
    <CardContent className="h-[300px] animate-pulse" />
  </Card>
</div>


)
}

export default function SummaryPage() {
const { eventId } = useParams()

const [rows, setRows] = useState<any[]>([])
const [scanLoading, setScanLoading] = useState(true)

if (!eventId || Array.isArray(eventId)) {
return null
}

const API = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/onsite/badges`

const { data, error, isLoading } =
useSWR<BadgesResponse>(API, fetcher)

useEffect(() => {
const loadData = async () => {
try {
setScanLoading(true)


    const data = await getScanSummary(eventId)

    setRows(data || [])
  } catch (error) {
    console.error(error)
  } finally {
    setScanLoading(false)
  }
}

loadData()


}, [eventId])

const analytics = useMemo(() => {
const totalScans = rows.reduce(
(sum, item) => sum + (item.scanCount || 0),
0,
)


const uniqueVisitors = new Set(
  rows.map((r) => r.regNum),
).size

const scanTypesMap: Record<string, number> = {}

rows.forEach((row) => {
  const key =
    row?.scanTypeId?.scanType || 'Other'

  scanTypesMap[key] =
    (scanTypesMap[key] || 0) +
    (row.scanCount || 0)
})

return {
  totalScans,

  uniqueVisitors,

  scanTypesCount:
    Object.keys(scanTypesMap).length,

  avgScans:
    uniqueVisitors > 0
      ? (
          totalScans / uniqueVisitors
        ).toFixed(1)
      : '0',

  scanTypesData: Object.entries(
    scanTypesMap,
  ).map(([name, value]) => ({
    name,
    value,
  })),

  topVisitors: [...rows]
    .sort(
      (a, b) =>
        (b.scanCount || 0) -
        (a.scanCount || 0),
    )
    .slice(0, 5),
}


}, [rows])

if (isLoading || scanLoading) {
return ( <div className="p-6"> <SummarySkeleton /> </div>
)
}

if (error) {
return ( <div className="p-6"> <Card> <CardContent className="py-12 text-center"> <h2 className="text-lg font-semibold">
Failed to load dashboard </h2>


        <p className="mt-2 text-sm text-muted-foreground">
          Unable to fetch badge summary data.
        </p>
      </CardContent>
    </Card>
  </div>
)


}

const badges: Badge[] = data?.data || []

const summary = buildBadgeSummary(badges)

return ( <div className="space-y-6 p-6">
{/* Header */}


  <div>
    <h1 className="text-3xl font-bold tracking-tight">
      Badge Summary Dashboard
    </h1>

    <p className="mt-1 text-muted-foreground">
      Badge printing analytics and onsite
      registration insights
    </p>
  </div>

  {/* Row 1 */}

  <div className="grid gap-4 lg:grid-cols-3">
    <BadgeOverviewCard {...summary.overview} />

    <SourceBreakdownCard
      items={summary.sourceBreakdown}
    />

    <ProfileBreakdownCard
      items={summary.profileBreakdown}
    />
  </div>

  {/* Row 2 */}

  <RecentPrintActivity
    items={summary.recentPrints}
  />

  {/* Row 3 */}

  <div className="grid gap-4 lg:grid-cols-2">
    <BadgeProfilePieChart
      data={summary.profileChartData}
    />

    <PrintStatusChart
      printed={
        summary.printedVsPending.printed
      }
      pending={
        summary.printedVsPending.pending
      }
    />
  </div>

  {/* Row 4 */}

  <PrintingTrendChart data={summary.trend} />

  {/* Row 5 */}

  <TopReprintedBadges
    items={summary.topReprints}
  />

  {/* ====================================================== */}
  {/* Scan Analytics */}
  {/* ====================================================== */}

  <div className="mt-10 border-t pt-10">
    <div className="mb-6">
      <h2 className="text-2xl font-bold tracking-tight">
        Scan Analytics Dashboard
      </h2>

      <p className="text-muted-foreground">
        Complete event scanning insights
      </p>
    </div>

    <SummaryCards
      totalScans={analytics.totalScans}
      uniqueVisitors={
        analytics.uniqueVisitors
      }
      scanTypes={analytics.scanTypesCount}
      avgScans={Number(
        analytics.avgScans,
      )}
    />

    <div className="mt-6">
      <HourlyTrendChart rows={rows} />
    </div>

    <div className="mt-6 grid gap-6 xl:grid-cols-2">
      <ScanTypeChart
        data={analytics.scanTypesData}
      />

      <TopVisitorsTable
        data={analytics.topVisitors}
      />
    </div>

    <div className="mt-6 grid gap-6 xl:grid-cols-2">
      <BadgeCategoryChart rows={rows} />

      <RegistrationTypeChart
        rows={rows}
      />
    </div>

    <div className="mt-6 grid gap-6 xl:grid-cols-2">
      <SponsorBreakdownChart
        rows={rows}
      />

      <ScanModeChart rows={rows} />
    </div>

    <div className="mt-6 grid gap-6 xl:grid-cols-2">
      <ReEntryAnalytics rows={rows} />

      <StateWiseTable rows={rows} />
    </div>

    <div className="mt-6">
      <TopScanTypes rows={rows} />
    </div>

    <div className="mt-6">
      <RecentActivity data={rows} />
    </div>
  </div>
</div>


)
}

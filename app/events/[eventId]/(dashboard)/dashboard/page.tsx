'use client'

import useSWR from 'swr'
import { useParams } from 'next/navigation'

import { Card, CardContent } from '@/components/ui/card'

import RegistrationOverview from '@/components/dashboard/RegistrationOverview'
import RevenueAnalytics from '@/components/dashboard/RevenueAnalytics'
import AttendeeInsights from '@/components/dashboard/AttendeeInsights'
import SponsorAnalytics from '@/components/dashboard/SponsorAnalytics'

import { fetcher } from '@/lib/fetcher'

interface RegistrationResponse {
  success: boolean
  total: number
  data: any[]
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Hero */}
      <Card>
        <CardContent className="h-32 animate-pulse" />
      </Card>

      {/* Section 1 */}
      <Card>
        <CardContent className="h-[550px] animate-pulse" />
      </Card>

      {/* Section 2 */}
      <Card>
        <CardContent className="h-[650px] animate-pulse" />
      </Card>

      {/* Section 3 */}
      <Card>
        <CardContent className="h-[900px] animate-pulse" />
      </Card>

      {/* Section 4 */}
      <Card>
        <CardContent className="h-[700px] animate-pulse" />
      </Card>
    </div>
  )
}

export default function RegistrationAnalyticsPage() {
  const { eventId } = useParams()

  if (!eventId || Array.isArray(eventId)) {
    return null
  }

  const API = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/registrations`

  const { data, error, isLoading, mutate } = useSWR<RegistrationResponse>(
    API,
    fetcher,
    {
      revalidateOnFocus: false,
      refreshInterval: 60000, // refresh every 1 minute
    },
  )

  if (isLoading) {
    return (
      <div className="p-6">
        <DashboardSkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="py-12 text-center">
            <h2 className="text-lg font-semibold text-red-600">
              Failed to load registration dashboard
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Unable to fetch registration analytics.
            </p>

            <button
              onClick={() => mutate()}
              className="mt-4 rounded-md bg-sky-700 px-4 py-2 text-white hover:bg-sky-800"
            >
              Retry
            </button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const registrations = data?.data || []

  return (
    <div className="space-y-8 p-4 md:p-6">
      {/* ===================================================== */}
      {/* HERO */}
      {/* ===================================================== */}

      <div className="rounded-2xl bg-gradient-to-r from-sky-700 via-sky-800 to-sky-900 p-6 text-white shadow-lg">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold">
              Registration Analytics Dashboard
            </h1>

            <p className="mt-2 text-sky-100">
              Registration, Revenue, Attendee & Sponsor Insights
            </p>
          </div>

          <div className="rounded-xl bg-white/10 px-5 py-4 backdrop-blur">
            <p className="text-sm text-sky-100">Total Registrations</p>

            <p className="text-4xl font-bold">{registrations.length}</p>
          </div>
        </div>
      </div>

      {/* ===================================================== */}
      {/* REGISTRATION OVERVIEW */}
      {/* ===================================================== */}

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold">Registration Overview</h2>

          <p className="text-muted-foreground">
            Registration source distribution and summary
          </p>
        </div>

        <RegistrationOverview registrations={registrations} />
      </section>

      {/* ===================================================== */}
      {/* REVENUE ANALYTICS */}
      {/* ===================================================== */}

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold">Revenue Analytics</h2>

          <p className="text-muted-foreground">
            Revenue insights and slab performance
          </p>
        </div>

        <RevenueAnalytics registrations={registrations} />
      </section>

      {/* ===================================================== */}
      {/* ATTENDEE INSIGHTS */}
      {/* ===================================================== */}

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold">Attendee Insights</h2>

          <p className="text-muted-foreground">
            Geographic and department wise analysis
          </p>
        </div>

        <AttendeeInsights registrations={registrations} />
      </section>

      {/* ===================================================== */}
      {/* SPONSOR ANALYTICS */}
      {/* ===================================================== */}

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold">Sponsor Analytics</h2>

          <p className="text-muted-foreground">
            Sponsor contribution and performance
          </p>
        </div>

        <SponsorAnalytics registrations={registrations} />
      </section>
    </div>
  )
}

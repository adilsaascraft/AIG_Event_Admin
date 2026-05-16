'use client'

import { useMemo, useState } from 'react'
import { useParams } from 'next/navigation'
import useSWR from 'swr'
import { motion } from 'framer-motion'

import { fetcher } from '@/lib/fetcher'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'

import {
  FaUsers,
  FaRupeeSign,
  FaBuilding,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaChartLine,
  FaGlobeAsia,
} from 'react-icons/fa'

import {
  MdGroups,
  MdOutlineWifi,
  MdWorkspacePremium,
  MdOfflineBolt,
  MdVerified,
} from 'react-icons/md'

// =========================================
// 🔥 State Normalizer
// =========================================

const normalizeState = (value?: string) => {
  if (!value) return 'Unknown'

  return value.trim().toLowerCase().replace(/\s+/g, ' ')
}

// =========================================
// 🔥 Convert To Title Case
// =========================================

const toTitleCase = (value: string) => {
  return value.replace(
    /\w\S*/g,
    (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase(),
  )
}

// =========================================
// 🔥 Currency Formatter
// =========================================

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

// =========================================
// 🔥 Component
// =========================================

export default function ConferenceSummaryCard() {
  const params = useParams()

  const eventId = params?.eventId as string

  // =========================================
  // 🔥 Mini Card Component
  // =========================================

  type MiniCardProps = {
    title: string
    value: string | number
    icon: any
  }

  function MiniCard({ title, value, icon: Icon }: MiniCardProps) {
    return (
      <Card className="shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{title}</p>

              <h3 className="text-2xl font-bold mt-1">{value}</h3>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-sky-500 text-white flex items-center justify-center shadow-md">
              <Icon className="text-xl" />
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // =========================================
  // 🔥 API
  // =========================================

  const { data, isLoading, error } = useSWR(
    eventId
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/registrations`
      : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 10000,
    },
  )

  // =========================================
  // 🔥 Safe Fallback
  // =========================================

  const regData = data || {}

  const registrations = Array.isArray(regData?.data) ? regData.data : []

  // =========================================
  // 🔥 Filters
  // =========================================

  const [registrationType, setRegistrationType] = useState('all')

  const [slabFilter, setSlabFilter] = useState('all')

  const [stateFilter, setStateFilter] = useState('all')

  // =========================================
  // 🔥 Filtered Data
  // =========================================

  const filteredRegistrations = useMemo(() => {
    return registrations.filter((r: any) => {
      const typeMatch =
        registrationType === 'all'
          ? true
          : r?.registrationType === registrationType

      const slabMatch =
        slabFilter === 'all'
          ? true
          : (r?.registrationSlabId?.slabName || 'With No Slab') ===
          slabFilter

      const stateMatch =
        stateFilter === 'all' ? true : normalizeState(r?.state) === stateFilter

      return typeMatch && slabMatch && stateMatch
    })
  }, [registrations, registrationType, slabFilter, stateFilter])

  // =========================================
  // 🔥 Analytics Engine
  // =========================================

  const analytics = useMemo(() => {
    const totalRegistrations = filteredRegistrations.length

    // =========================================
    // Revenue
    // =========================================

    const totalRevenue = filteredRegistrations.reduce(
      (sum: number, r: any) => sum + Number(r?.registrationSlabId?.amount || 0),
      0,
    )

    const avgRevenue =
      totalRegistrations > 0 ? Math.round(totalRevenue / totalRegistrations) : 0

    // =========================================
    // Registration Type Analytics
    // =========================================

    const onlineCount = filteredRegistrations.filter((r: any) =>
      r?.registrationType?.toLowerCase()?.includes('online'),
    ).length

    const offlineCount = filteredRegistrations.filter((r: any) =>
      r?.registrationType?.toLowerCase()?.includes('offline'),
    ).length

    const sponsorCount = filteredRegistrations.filter((r: any) =>
      r?.registrationType?.toLowerCase()?.includes('sponsor'),
    ).length

    const paidCount = filteredRegistrations.filter(
      (r: any) => r?.isPaid === true,
    ).length

    // =========================================
    // Slab Analytics
    // =========================================

    const slabMap: Record<
      string,
      {
        count: number
        revenue: number
      }
    > = {}

    filteredRegistrations.forEach((r: any) => {
      const slabName = r?.registrationSlabId?.slabName || 'With No Slab'

      const amount = Number(r?.registrationSlabId?.amount || 0)

      if (!slabMap[slabName]) {
        slabMap[slabName] = {
          count: 0,
          revenue: 0,
        }
      }

      slabMap[slabName].count += 1
      slabMap[slabName].revenue += amount
    })

    const slabAnalytics = Object.entries(slabMap)
      .map(([name, value]) => ({
        name,
        count: value.count,
        revenue: value.revenue,
      }))
      .sort((a, b) => b.count - a.count)

    // =========================================
    // State Analytics
    // =========================================

    const stateMap: Record<string, number> = {}

    filteredRegistrations.forEach((r: any) => {
      const normalizedState = normalizeState(r?.state)

      stateMap[normalizedState] = (stateMap[normalizedState] || 0) + 1
    })

    const topStates = Object.entries(stateMap)
      .map(([name, value]) => ({
        name: toTitleCase(name),
        value,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5)


    // =========================================
    // 🔥 Top Registration Sources Analytics
    // =========================================

    const registrationSourceMap: Record<string, number> = {}

    filteredRegistrations.forEach((r: any) => {
      let sourceName = 'Delegate'

      // ✅ Sponsor Registration
      if (r?.sponsorId?._id) {
        sourceName = `Sponsor / ${r?.sponsorId?.sponsorName || 'Unknown'}`
      }

      // ✅ Event Admin Registration
      else if (r?.eventAdminId?._id) {
        sourceName = `Event Admin / ${r?.eventAdminId?.name || 'Unknown'
          }`
      }

      // ✅ Normal Delegate Registration
      else {
        sourceName = 'Delegate'
      }

      registrationSourceMap[sourceName] =
        (registrationSourceMap[sourceName] || 0) + 1
    })

    const topRegistrations = Object.entries(registrationSourceMap)
      .map(([name, value]) => ({
        name,
        value,
      }))
      .sort((a, b) => b.value - a.value)

    // =========================================
    // Latest Registration
    // =========================================

    const latestRegistration = [...filteredRegistrations].sort(
      (a: any, b: any) =>
        new Date(b?.createdAt).getTime() - new Date(a?.createdAt).getTime(),
    )[0]

    // =========================================
    // Growth Analytics
    // =========================================

    const currentMonth = new Date().getMonth()

    const currentMonthCount = filteredRegistrations.filter((r: any) => {
      const date = new Date(r?.createdAt)

      return date.getMonth() === currentMonth
    }).length

    const growthRate =
      totalRegistrations > 0
        ? ((currentMonthCount / totalRegistrations) * 100).toFixed(1)
        : '0'

    // =========================================
    // Geographic Analytics
    // =========================================

    const totalCountries = new Set(
      filteredRegistrations.map((r: any) => r?.country).filter(Boolean),
    ).size

    const totalStates = new Set(
      filteredRegistrations
        .map((r: any) => normalizeState(r?.state))
        .filter(Boolean),
    ).size

    return {
      totalRegistrations,
      totalRevenue,
      avgRevenue,

      onlineCount,
      offlineCount,
      sponsorCount,
      paidCount,

      slabAnalytics,
      topStates,
      topRegistrations,

      latestRegistration,

      currentMonthCount,
      growthRate,

      totalCountries,
      totalStates,
    }
  }, [filteredRegistrations])

  // =========================================
  // 🔥 Dropdown Options
  // =========================================

  const slabOptions: string[] = Array.from(
    new Set(
      registrations.map(
        (r: any) => r?.registrationSlabId?.slabName || 'nt Admin',
      ),
    ),
  )

  const stateOptions: string[] = Array.from<string>(
    new Set<string>(registrations.map((r: any) => normalizeState(r?.state))),
  )
    .filter((state): state is string => Boolean(state))
    .sort()

  // =========================================
  // 🔥 Error State
  // =========================================

  if (error) {
    return (
      <Card className="border-red-200 shadow-sm">
        <CardContent className="py-10 text-center">
          <h2 className="text-red-500 font-semibold text-lg">
            Failed to load analytics
          </h2>

          <p className="text-muted-foreground text-sm mt-1">
            Please check API response or authentication token.
          </p>
        </CardContent>
      </Card>
    )
  }

  // =========================================
  // 🔥 Loading State
  // =========================================

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-40 rounded-2xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* ========================================= */}
      {/* 🔥 Header */}
      {/* ========================================= */}

      <Card className="overflow-hidden border-0 shadow-xl bg-gradient-to-r from-sky-600 via-sky-500 to-cyan-500 text-white">
        <CardContent className="p-6">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-3xl bg-white/15 backdrop-blur flex items-center justify-center">
                <FaChartLine className="text-3xl" />
              </div>

              <div>
                <h2 className="text-3xl font-bold">Conference Analytics</h2>

                <p className="text-sky-100 mt-1">
                  Advanced registration & revenue intelligence
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge className="bg-white/15 text-white border-white/20 hover:bg-white/20">
                {analytics.totalRegistrations} Registrations
              </Badge>

              <Badge className="bg-white/15 text-white border-white/20 hover:bg-white/20">
                {formatCurrency(analytics.totalRevenue)}
              </Badge>

              <Badge className="bg-white/15 text-white border-white/20 hover:bg-white/20">
                {analytics.growthRate}% This Month
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ========================================= */}
      {/* 🔥 Filters */}
      {/* ========================================= */}

      <Card className="shadow-sm">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Registration Type */}
            <Select
              value={registrationType}
              onValueChange={setRegistrationType}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Registration Type" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>

                <SelectItem value="Online Registration">
                  Online Registration
                </SelectItem>

                <SelectItem value="Offline Registration">
                  Offline Registration
                </SelectItem>

                <SelectItem value="Sponsor Registration">
                  Sponsor Registration
                </SelectItem>
              </SelectContent>
            </Select>

            {/* Slab */}
            <Select value={slabFilter} onValueChange={setSlabFilter}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select Slab" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Slabs</SelectItem>

                {slabOptions.map((slab) => (
                  <SelectItem key={slab} value={slab}>
                    {slab}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* State */}
            <Select value={stateFilter} onValueChange={setStateFilter}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select State" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All States</SelectItem>

                {stateOptions.map((state) => (
                  <SelectItem key={state} value={state}>
                    {toTitleCase(state)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* ========================================= */}
      {/* 🔥 KPI Cards */}
      {/* ========================================= */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            title: 'Total Registrations',
            value: analytics.totalRegistrations,
            icon: FaUsers,
          },

          {
            title: 'Total Revenue',
            value: formatCurrency(analytics.totalRevenue),
            icon: FaRupeeSign,
          },

          {
            title: 'Average Revenue',
            value: formatCurrency(analytics.avgRevenue),
            icon: MdWorkspacePremium,
          },

          {
            title: 'Countries',
            value: analytics.totalCountries,
            icon: FaGlobeAsia,
          },
        ].map((item, index) => {
          const Icon = item.icon

          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="relative overflow-hidden border shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 to-transparent" />

                <CardContent className="relative p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">
                        {item.title}
                      </p>

                      <h2 className="text-3xl font-bold mt-2">{item.value}</h2>
                    </div>

                    <div className="w-14 h-14 rounded-2xl bg-sky-500 text-white flex items-center justify-center">
                      <Icon className="text-2xl" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* ========================================= */}
      {/* 🔥 Advanced Analytics */}
      {/* ========================================= */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Slab Analytics */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Registration Slab Analytics</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {analytics.slabAnalytics.map((slab: any, index: number) => {
              const percentage =
                analytics.totalRegistrations > 0
                  ? ((slab.count / analytics.totalRegistrations) * 100).toFixed(
                    0,
                  )
                  : 0

              return (
                <div key={slab.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{slab.name}</p>

                      <p className="text-xs text-muted-foreground">
                        {formatCurrency(slab.revenue)}
                      </p>
                    </div>

                    <Badge variant="secondary">{slab.count}</Badge>
                  </div>

                  <Progress value={Number(percentage)} />

                  {index !== analytics.slabAnalytics.length - 1 && (
                    <Separator />
                  )}
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Top States */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Top States</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {analytics.topStates.map((state: any) => (
              <div
                key={state.name}
                className="flex items-center justify-between rounded-xl border p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
                    <FaMapMarkerAlt />
                  </div>

                  <div>
                    <p className="font-medium text-sm">{state.name}</p>

                    <p className="text-xs text-muted-foreground">
                      Registrations
                    </p>
                  </div>
                </div>

                <Badge>{state.value}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top Registrations */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Top Registrations</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {analytics.topRegistrations.map((item: any) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-xl border p-3 hover:bg-muted/40 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <MdGroups />
                  </div>

                  <div>
                    <p className="font-medium text-sm line-clamp-1">
                      {item.name}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      Registration Source
                    </p>
                  </div>
                </div>

                <Badge variant="secondary">{item.value}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* ========================================= */}
      {/* 🔥 Registration Intelligence */}
      {/* ========================================= */}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <MiniCard
          title="Online Registrations"
          value={analytics.onlineCount}
          icon={MdOutlineWifi}
        />

        <MiniCard
          title="Offline Registrations"
          value={analytics.offlineCount}
          icon={MdOfflineBolt}
        />

        <MiniCard
          title="Sponsor Registrations"
          value={analytics.sponsorCount}
          icon={MdGroups}
        />

        <MiniCard
          title="Paid Registrations"
          value={analytics.paidCount}
          icon={MdVerified}
        />
      </div>

      {/* ========================================= */}
      {/* 🔥 Latest Registration */}
      {/* ========================================= */}

      {analytics.latestRegistration && (
        <Card className="shadow-sm border-sky-200">
          <CardHeader>
            <CardTitle>Latest Registration Activity</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
              <div>
                <h3 className="text-xl font-bold">
                  {analytics.latestRegistration?.name}
                </h3>

                <p className="text-muted-foreground mt-1">
                  {analytics.latestRegistration?.affiliation}
                </p>

                <div className="flex flex-wrap gap-2 mt-4">
                  <Badge>
                    {analytics.latestRegistration?.registrationType}
                  </Badge>

                  <Badge variant="secondary">
                    {analytics.latestRegistration?.registrationSlabId
                      ?.slabName || 'With No Slab'}
                  </Badge>

                  <Badge variant="outline">
                    {analytics.latestRegistration?.state}
                  </Badge>
                </div>
              </div>

              <div className="text-right">
                <p className="text-muted-foreground text-sm">Revenue</p>

                <h2 className="text-4xl font-bold text-emerald-600">
                  {formatCurrency(
                    Number(
                      analytics.latestRegistration?.registrationSlabId
                        ?.amount || 0,
                    ),
                  )}
                </h2>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

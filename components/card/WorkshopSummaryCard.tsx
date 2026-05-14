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
  FaBookOpen,
  FaRupeeSign,
  FaMoneyBillWave,
  FaGift,
  FaCalendarAlt,
  FaChartLine,
  FaMapMarkerAlt,
  FaUniversity,
} from 'react-icons/fa'

import {
  MdOutlineWorkspacePremium,
  MdVerified,
  MdEventAvailable,
} from 'react-icons/md'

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
// 🔥 Title Case
// =========================================

const toTitleCase = (value?: string) => {
  if (!value) return 'Unknown'

  return value.replace(
    /\w\S*/g,
    (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase(),
  )
}

// =========================================
// 🔥 Component
// =========================================

export default function WorkshopSummaryCard() {
  const params = useParams()

  const eventId = params?.eventId as string

  // =========================================
  // 🔥 API
  // =========================================

  const { data, isLoading, error } = useSWR(
    eventId
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/workshop-registrations`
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

  const workshopData = data || {}

  const registrations = Array.isArray(workshopData?.data)
    ? workshopData.data
    : []

  // =========================================
  // 🔥 Extract Workshops
  // =========================================

  const allWorkshops = useMemo(() => {
    return registrations.flatMap((reg: any) =>
      (reg?.workshops || []).map((ws: any) => ({
        ...ws,
        registration: reg,
      })),
    )
  }, [registrations])

  // =========================================
  // 🔥 Filters
  // =========================================

  const [categoryFilter, setCategoryFilter] = useState('all')

  const [typeFilter, setTypeFilter] = useState('all')

  const [hallFilter, setHallFilter] = useState('all')

  // =========================================
  // 🔥 Filtered Workshops
  // =========================================

  const filteredWorkshops = useMemo(() => {
    return allWorkshops.filter((ws: any) => {
      const workshop = ws?.workshopIds || {}

      const categoryMatch =
        categoryFilter === 'all'
          ? true
          : workshop?.workshopCategory === categoryFilter

      const typeMatch =
        typeFilter === 'all'
          ? true
          : workshop?.workshopRegistrationType === typeFilter

      const hallMatch =
        hallFilter === 'all' ? true : workshop?.hallName === hallFilter

      return categoryMatch && typeMatch && hallMatch
    })
  }, [allWorkshops, categoryFilter, typeFilter, hallFilter])

  // =========================================
  // 🔥 Analytics Engine
  // =========================================

  const analytics = useMemo(() => {
    const totalRegistrations = registrations.length

    const totalWorkshops = filteredWorkshops.length

    // =========================================
    // Revenue
    // =========================================

    const totalRevenue = filteredWorkshops.reduce(
      (sum: number, ws: any) => sum + Number(ws?.workshopIds?.amount || 0),
      0,
    )

    const avgRevenue =
      totalWorkshops > 0 ? Math.round(totalRevenue / totalWorkshops) : 0

    // =========================================
    // Paid / Free
    // =========================================

    const paidWorkshops = filteredWorkshops.filter(
      (ws: any) => ws?.workshopIds?.workshopRegistrationType === 'Paid',
    ).length

    const freeWorkshops = filteredWorkshops.filter(
      (ws: any) => ws?.workshopIds?.workshopRegistrationType === 'Free',
    ).length

    // =========================================
    // Spot Registrations
    // =========================================

    const spotRegistrations = registrations.filter(
      (r: any) => r?.spotRegistration === true,
    ).length

    // =========================================
    // Payment Completed
    // =========================================

    const completedPayments = registrations.filter(
      (r: any) => r?.paymentStatus?.toLowerCase() === 'completed',
    ).length

    // =========================================
    // Categories Analytics
    // =========================================

    const categoryMap: Record<string, number> = {}

    filteredWorkshops.forEach((ws: any) => {
      const category = ws?.workshopIds?.workshopCategory || 'Unknown'

      categoryMap[category] = (categoryMap[category] || 0) + 1
    })

    const topCategories = Object.entries(categoryMap)
      .map(([name, value]) => ({
        name,
        value,
      }))
      .sort((a, b) => b.value - a.value)

    // =========================================
    // Hall Analytics
    // =========================================

    const hallMap: Record<string, number> = {}

    filteredWorkshops.forEach((ws: any) => {
      const hall = ws?.workshopIds?.hallName || 'Unknown'

      hallMap[hall] = (hallMap[hall] || 0) + 1
    })

    const topHalls = Object.entries(hallMap)
      .map(([name, value]) => ({
        name,
        value,
      }))
      .sort((a, b) => b.value - a.value)

    // =========================================
    // Workshop Analytics
    // =========================================

    const workshopMap: Record<
      string,
      {
        count: number
        revenue: number
      }
    > = {}

    filteredWorkshops.forEach((ws: any) => {
      const workshopName = ws?.workshopIds?.workshopName || 'Unknown'

      const amount = Number(ws?.workshopIds?.amount) || 0

      if (!workshopMap[workshopName]) {
        workshopMap[workshopName] = {
          count: 0,
          revenue: 0,
        }
      }

      workshopMap[workshopName].count += 1
      workshopMap[workshopName].revenue += amount
    })

    const topWorkshops = Object.entries(workshopMap)
      .map(([name, value]) => ({
        name,
        count: value.count,
        revenue: value.revenue,
      }))
      .sort((a, b) => b.count - a.count)

    // =========================================
    // Latest Registration
    // =========================================

    const latestRegistration = [...registrations].sort(
      (a: any, b: any) =>
        new Date(b?.createdAt).getTime() - new Date(a?.createdAt).getTime(),
    )[0]

    // =========================================
    // This Month
    // =========================================

    const currentMonth = new Date().getMonth()

    const thisMonthRegistrations = registrations.filter((r: any) => {
      const date = new Date(r?.createdAt)

      return date.getMonth() === currentMonth
    }).length

    const growthRate =
      totalRegistrations > 0
        ? ((thisMonthRegistrations / totalRegistrations) * 100).toFixed(1)
        : '0'

    return {
      totalRegistrations,
      totalWorkshops,

      totalRevenue,
      avgRevenue,

      paidWorkshops,
      freeWorkshops,

      completedPayments,
      spotRegistrations,

      topCategories,
      topHalls,
      topWorkshops,

      latestRegistration,

      thisMonthRegistrations,
      growthRate,
    }
  }, [filteredWorkshops, registrations])

  // =========================================
  // 🔥 Dropdown Options
  // =========================================

  const categoryOptions: string[] = Array.from(
    new Set(allWorkshops.map((ws: any) => ws?.workshopIds?.workshopCategory)),
  ).filter(Boolean) as string[]

  const hallOptions: string[] = Array.from(
    new Set(allWorkshops.map((ws: any) => ws?.workshopIds?.hallName)),
  ).filter(Boolean) as string[]

  // =========================================
  // 🔥 Error State
  // =========================================

  if (error) {
    return (
      <Card className="border-red-200 shadow-sm">
        <CardContent className="py-10 text-center">
          <h2 className="text-red-500 font-semibold text-lg">
            Failed to load workshop analytics
          </h2>

          <p className="text-muted-foreground text-sm mt-1">
            Please verify workshop API response.
          </p>
        </CardContent>
      </Card>
    )
  }

  // =========================================
  // 🔥 Loading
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

      <Card className="overflow-hidden border-0 shadow-xl bg-gradient-to-r from-violet-600 via-purple-500 to-fuchsia-500 text-white">
        <CardContent className="p-6">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-3xl bg-white/15 backdrop-blur flex items-center justify-center">
                <FaChartLine className="text-3xl" />
              </div>

              <div>
                <h2 className="text-3xl font-bold">Workshop Analytics</h2>

                <p className="text-purple-100 mt-1">
                  Advanced workshop registration intelligence
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge className="bg-white/15 text-white border-white/20">
                {analytics.totalRegistrations} Payments
              </Badge>

              <Badge className="bg-white/15 text-white border-white/20">
                {formatCurrency(analytics.totalRevenue)}
              </Badge>

              <Badge className="bg-white/15 text-white border-white/20">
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
            {/* Category */}
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className='w-full'>
                <SelectValue placeholder="Workshop Category" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>

                {categoryOptions.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Type */}
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className='w-full'>
                <SelectValue placeholder="Registration Type" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>

                <SelectItem value="Paid">Paid Registrations</SelectItem>

                <SelectItem value="Free">Free Registrations</SelectItem>
              </SelectContent>
            </Select>

            {/* Hall */}
            <Select value={hallFilter} onValueChange={setHallFilter}>
              <SelectTrigger className='w-full'>
                <SelectValue placeholder="Hall Name" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Halls</SelectItem>

                {hallOptions.map((hall) => (
                  <SelectItem key={hall} value={hall}>
                    {hall}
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
            title: 'Total Workshop Registrations',
            value: analytics.totalWorkshops,
            icon: FaBookOpen,
          },

          {
            title: 'Total Revenue',
            value: formatCurrency(analytics.totalRevenue),
            icon: FaRupeeSign,
          },

          {
            title: 'Average Revenue',
            value: formatCurrency(analytics.avgRevenue),
            icon: MdOutlineWorkspacePremium,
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
                <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-transparent" />

                <CardContent className="relative p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">
                        {item.title}
                      </p>

                      <h2 className="text-3xl font-bold mt-2">{item.value}</h2>
                    </div>

                    <div className="w-14 h-14 rounded-2xl bg-violet-500 text-white flex items-center justify-center">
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
        {/* Workshop Analytics */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Top Workshops</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {analytics.topWorkshops.map((workshop: any, index: number) => {
              const percentage =
                analytics.totalWorkshops > 0
                  ? ((workshop.count / analytics.totalWorkshops) * 100).toFixed(
                      0,
                    )
                  : 0

              return (
                <div key={workshop.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{workshop.name}</p>

                      <p className="text-xs text-muted-foreground">
                        {formatCurrency(workshop.revenue)}
                      </p>
                    </div>

                    <Badge variant="secondary">{workshop.count}</Badge>
                  </div>

                  <Progress value={Number(percentage)} />

                  {index !== analytics.topWorkshops.length - 1 && <Separator />}
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Categories */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Workshop Categories</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {analytics.topCategories.map((category: any) => (
              <div
                key={category.name}
                className="flex items-center justify-between rounded-xl border p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
                    <FaBookOpen />
                  </div>

                  <div>
                    <p className="font-medium text-sm">{category.name}</p>

                    <p className="text-xs text-muted-foreground">Workshop Registraions</p>
                  </div>
                </div>

                <Badge>{category.value}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Halls */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Workshop Halls</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {analytics.topHalls.map((hall: any) => (
              <div
                key={hall.name}
                className="flex items-center justify-between rounded-xl border p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-fuchsia-100 text-fuchsia-600 flex items-center justify-center">
                    <FaUniversity />
                  </div>

                  <div>
                    <p className="font-medium text-sm">{hall.name}</p>

                    <p className="text-xs text-muted-foreground">
                      Registrations
                    </p>
                  </div>
                </div>

                <Badge variant="secondary">{hall.value}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* ========================================= */}
      {/* 🔥 Intelligence Cards */}
      {/* ========================================= */}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <MiniCard
          title="Paid Registrations"
          value={analytics.paidWorkshops}
          icon={FaMoneyBillWave}
        />

        <MiniCard
          title="Free Workshops"
          value={analytics.freeWorkshops}
          icon={FaGift}
        />

        <MiniCard
          title="Spot Registration"
          value={analytics.spotRegistrations}
          icon={MdEventAvailable}
        />

        <MiniCard
          title="This Month"
          value={analytics.thisMonthRegistrations}
          icon={FaCalendarAlt}
        />
      </div>

      {/* ========================================= */}
      {/* 🔥 Latest Registration */}
      {/* ========================================= */}

      {analytics.latestRegistration && (
        <Card className="shadow-sm border-violet-200">
          <CardHeader>
            <CardTitle>Latest Workshop Registration</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
              <div>
                <h3 className="text-xl font-bold">
                  {analytics.latestRegistration?.userId?.name}
                </h3>

                <p className="text-muted-foreground mt-1">
                  {analytics.latestRegistration?.userId?.email}
                </p>

                <div className="flex flex-wrap gap-2 mt-4">
                  <Badge>{analytics.latestRegistration?.paymentStatus}</Badge>

                  <Badge variant="secondary">
                    {analytics.latestRegistration?.registrationType}
                  </Badge>

                  <Badge variant="outline">
                    {
                      analytics.latestRegistration?.workshops?.[0]?.workshopIds
                        ?.workshopCategory
                    }
                  </Badge>
                </div>
              </div>

              <div className="text-right">
                <p className="text-muted-foreground text-sm">Total Amount</p>

                <h2 className="text-4xl font-bold text-emerald-600">
                  {formatCurrency(
                    Number(analytics.latestRegistration?.totalAmount || 0),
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

// =========================================
// 🔥 Mini Card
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

          <div className="w-12 h-12 rounded-2xl bg-violet-500 text-white flex items-center justify-center shadow-md">
            <Icon className="text-xl" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

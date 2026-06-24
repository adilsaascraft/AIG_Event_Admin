'use client'

import { Card } from '@/components/ui/card'

import { Trophy, Users, IndianRupee, TrendingUp } from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

interface Props {
  registrations: any[]
}

const COLORS = [
  '#0284c7',
  '#0369a1',
  '#0ea5e9',
  '#38bdf8',
  '#7dd3fc',
  '#bae6fd',
]

export default function SponsorAnalytics({ registrations }: Props) {
  const sponsorRegistrations = registrations.filter(
    (reg) =>
      reg.sponsorId ||
      reg.sponsorName ||
      reg.registrationType === 'Sponsor Registration',
  )

  const totalSponsors = new Set(
    sponsorRegistrations.map(
      (reg) => reg.sponsorId?.sponsorName || reg.sponsorName,
    ),
  ).size

  const sponsorRevenue = sponsorRegistrations.reduce(
    (sum, reg) => sum + Number(reg.registrationSlabId?.amount) || 0,
    0,
  )

  const totalRevenue = registrations.reduce(
    (sum, reg) => sum + Number(reg.registrationSlabId?.amount) || 0,
    0,
  )

  const contributionPercentage =
    totalRevenue > 0 ? ((sponsorRevenue / totalRevenue) * 100).toFixed(1) : '0'

  const sponsorMap: Record<
    string,
    {
      registrations: number
      revenue: number
    }
  > = {}

  sponsorRegistrations.forEach((reg) => {
    const sponsorName =
      reg.sponsorId?.sponsorName || reg.sponsorName || 'Other Sponsor'

    if (!sponsorMap[sponsorName]) {
      sponsorMap[sponsorName] = {
        registrations: 0,
        revenue: 0,
      }
    }

    sponsorMap[sponsorName].registrations += 1

    sponsorMap[sponsorName].revenue += Number(reg.amount) || 0
  })

  const sponsorData = Object.entries(sponsorMap)
    .map(([name, value]) => ({
      name,
      registrations: value.registrations,
      revenue: value.revenue,
    }))
    .sort((a, b) => b.registrations - a.registrations)

  const topSponsor = sponsorData[0] || null

  const pieData = sponsorData.slice(0, 5).map((item) => ({
    name: item.name,
    value: item.registrations,
  }))

  return (
    <Card className="p-0 overflow-hidden border-sky-200 shadow-lg shadow-sky-100">
      {/* Header */}
      <div className="border-b border-sky-100 bg-gradient-to-r from-sky-50 to-white p-5">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-sky-600" />

          <h2 className="font-bold text-slate-900">Sponsor Analytics</h2>
        </div>

        <p className="mt-1 text-sm text-slate-500">
          Sponsor contribution and performance insights
        </p>
      </div>

      <div className="space-y-6 p-5">
        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-sky-100 bg-gradient-to-br from-white to-sky-50 p-5">
            <p className="text-sm text-slate-500">Sponsors</p>

            <p className="mt-2 text-3xl font-bold text-sky-700">
              {totalSponsors}
            </p>
          </div>

          <div className="rounded-xl border border-purple-100 bg-gradient-to-br from-white to-purple-50 p-5">
            <p className="text-sm text-slate-500">Sponsored Registrations</p>

            <p className="mt-2 text-3xl font-bold text-purple-700">
              {sponsorRegistrations.length}
            </p>
          </div>

          <div className="rounded-xl border border-green-100 bg-gradient-to-br from-white to-green-50 p-5">
            <p className="text-sm text-slate-500">Sponsor Revenue</p>

            <p className="mt-2 text-3xl font-bold text-green-700">
              ₹{sponsorRevenue.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-orange-100 bg-gradient-to-br from-white to-orange-50 p-5">
            <p className="text-sm text-slate-500">Revenue Contribution</p>

            <p className="mt-2 text-3xl font-bold text-orange-600">
              {contributionPercentage}%
            </p>
          </div>
        </div>

        {/* Top Sponsor */}
        {topSponsor && (
          <div className="rounded-xl border border-sky-100 bg-gradient-to-br from-white via-sky-50/20 to-sky-100/40 p-5">
            <div className="mb-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-sky-600" />

              <h3 className="font-semibold text-slate-900">Top Sponsor</h3>
            </div>

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-slate-500">Sponsor Name</p>

                <p className="text-2xl font-bold text-sky-800">
                  {topSponsor.name}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-slate-500">Registrations</p>

                  <p className="text-xl font-bold text-slate-900">
                    {topSponsor.registrations}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Revenue</p>

                  <p className="text-xl font-bold text-green-600">
                    ₹{topSponsor.revenue.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Charts */}
        <div className="grid gap-6 xl:grid-cols-2">
          <div className="rounded-xl border border-sky-100 bg-white p-5">
            <h3 className="mb-4 font-semibold text-slate-900">
              Sponsor Registrations
            </h3>

            <div className="h-[350px]">
              <ResponsiveContainer>
                <BarChart data={sponsorData}>
                  <XAxis
                    dataKey="name"
                    angle={-15}
                    textAnchor="end"
                    height={70}
                  />

                  <YAxis />

                  <Tooltip />

                  <Bar
                    dataKey="registrations"
                    fill="#0284c7"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-sky-100 bg-white p-5">
            <h3 className="mb-4 font-semibold text-slate-900">
              Sponsor Distribution
            </h3>

            <div className="h-[350px]">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={110}
                    innerRadius={55}
                    paddingAngle={3}
                    label
                  >
                    {pieData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-sky-100 bg-white">
          <div className="border-b border-sky-100 bg-sky-50/50 px-5 py-4">
            <h3 className="font-semibold text-slate-900">Sponsor Breakdown</h3>
          </div>

          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-sky-100">
                  <th className="px-5 py-3 text-left font-semibold text-slate-700">
                    Sponsor
                  </th>

                  <th className="px-5 py-3 text-right font-semibold text-slate-700">
                    Registrations
                  </th>

                  <th className="px-5 py-3 text-right font-semibold text-slate-700">
                    Revenue
                  </th>
                </tr>
              </thead>

              <tbody>
                {sponsorData.map((s, i) => (
                  <tr
                    key={s.name}
                    className={`border-b border-slate-100 ${
                      i % 2 === 0 ? 'bg-white' : 'bg-sky-50/20'
                    }`}
                  >
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {s.name}
                    </td>

                    <td className="px-5 py-4 text-right text-slate-600">
                      {s.registrations}
                    </td>

                    <td className="px-5 py-4 text-right font-bold text-green-600">
                      ₹{s.revenue.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Card>
  )
}

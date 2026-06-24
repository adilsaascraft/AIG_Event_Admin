'use client'

import { Card } from '@/components/ui/card'

import { IndianRupee, TrendingUp, Trophy } from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts'

interface Props {
  registrations: any[]
}

export default function RevenueAnalytics({ registrations }: Props) {
  const totalRevenue = registrations.reduce(
    (sum, reg) => sum + (Number(reg.registrationSlabId?.amount) || 0),
    0,
  )

  const paidRegistrations = registrations.filter(
    (reg) => Number(reg.registrationSlabId?.amount) > 0,
  )

  const avgTicketValue =
    paidRegistrations.length > 0 ? totalRevenue / paidRegistrations.length : 0

  const slabMap: Record<
    string,
    {
      registrations: number
      revenue: number
    }
  > = {}

  registrations.forEach((reg) => {
    const slab = reg.registrationSlabId?.slabName || 'Other'

    if (!slabMap[slab]) {
      slabMap[slab] = {
        registrations: 0,
        revenue: 0,
      }
    }

    slabMap[slab].registrations += 1

    slabMap[slab].revenue += Number(reg.registrationSlabId?.amount) || 0
  })

  const slabData = Object.entries(slabMap)
    .map(([name, value]) => ({
      name,
      registrations: value.registrations,
      revenue: value.revenue,
    }))
    .sort((a, b) => b.revenue - a.revenue)

  const highestRevenueSlab = slabData[0] || null

  return (
    <Card className="p-0 overflow-hidden border-sky-200 shadow-lg shadow-sky-100">
      {/* Header */}
      <div className="border-b border-sky-100 bg-gradient-to-r from-sky-50 to-white p-5">
        <div className="flex items-center gap-2">
          <IndianRupee className="h-5 w-5 text-sky-600" />

          <h2 className="font-bold text-slate-900">Revenue Analytics</h2>
        </div>

        <p className="mt-1 text-sm text-slate-500">
          Revenue performance and registration income
        </p>
      </div>

      <div className="space-y-6 p-5">
        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-green-100 bg-gradient-to-br from-white to-green-50 p-5">
            <div className="mb-2 flex items-center gap-2">
              <IndianRupee className="h-4 w-4 text-green-600" />

              <span className="text-sm text-slate-500">Total Revenue</span>
            </div>

            <p className="text-3xl font-bold text-green-700">
              ₹{totalRevenue.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-sky-100 bg-gradient-to-br from-white to-sky-50 p-5">
            <div className="mb-2 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-sky-600" />

              <span className="text-sm text-slate-500">Avg Revenue Value</span>
            </div>

            <p className="text-3xl font-bold text-sky-700">
              ₹{Math.round(avgTicketValue).toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-purple-100 bg-gradient-to-br from-white to-purple-50 p-5">
            <div className="mb-2 flex items-center gap-2">
              <Trophy className="h-4 w-4 text-purple-600" />

              <span className="text-sm text-slate-500">
                Highest Revenue Slab
              </span>
            </div>

            <p className="text-lg font-bold text-purple-700">
              {highestRevenueSlab?.name || '-'}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              ₹{highestRevenueSlab?.revenue?.toLocaleString() || 0}
            </p>
          </div>
        </div>

        {/* Revenue Chart */}
        <div className="rounded-xl border border-sky-100 bg-gradient-to-br from-white via-sky-50/20 to-sky-100/40 p-5">
          <div className="mb-4">
            <h3 className="font-semibold text-slate-900">
              Revenue By Registration Slab
            </h3>

            <p className="text-sm text-slate-500">
              Revenue contribution from each registration category
            </p>
          </div>

          <div className="h-[350px]">
            <ResponsiveContainer>
              <BarChart data={slabData}>
                <XAxis
                  dataKey="name"
                  angle={-15}
                  textAnchor="end"
                  height={70}
                  tick={{
                    fill: '#64748b',
                    fontSize: 12,
                  }}
                />

                <YAxis
                  tick={{
                    fill: '#64748b',
                  }}
                />

                <Tooltip
                  formatter={(value) => [
                    `₹${Number(value).toLocaleString()}`,
                    'Revenue',
                  ]}
                />

                <Bar dataKey="revenue" radius={[8, 8, 0, 0]} fill="#0284c7" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Breakdown Table */}
        <div className="rounded-xl border border-sky-100 bg-white">
          <div className="border-b border-sky-100 px-5 py-4">
            <h3 className="font-semibold text-slate-900">Revenue Breakdown</h3>

            <p className="text-sm text-slate-500">
              Revenue generated by each registration slab
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-sky-100 bg-sky-50/50">
                  <th className="px-5 py-3 text-left font-semibold text-slate-700">
                    Slab
                  </th>

                  <th className="px-5 py-3 text-right font-semibold text-slate-700">
                    Registrations
                  </th>

                  <th className="px-5 py-3 text-right font-semibold text-slate-700">
                    Revenue
                  </th>

                  <th className="px-5 py-3 text-right font-semibold text-slate-700">
                    Avg Revenue
                  </th>
                </tr>
              </thead>

              <tbody>
                {slabData.map((item, index) => (
                  <tr
                    key={item.name}
                    className={`border-b border-slate-100 ${
                      index % 2 === 0 ? 'bg-white' : 'bg-sky-50/20'
                    }`}
                  >
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {item.name}
                    </td>

                    <td className="px-5 py-4 text-right text-slate-600">
                      {item.registrations}
                    </td>

                    <td className="px-5 py-4 text-right font-bold text-green-600">
                      ₹{item.revenue.toLocaleString()}
                    </td>

                    <td className="px-5 py-4 text-right text-slate-700">
                      ₹
                      {Math.round(
                        item.revenue / item.registrations,
                      ).toLocaleString()}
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

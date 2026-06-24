'use client'

import { Card } from '@/components/ui/card'

import { MapPinned, Building2, TrendingUp } from 'lucide-react'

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
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts'

interface Props {
  registrations: any[]
}


const normalizeText = (value?: string) => {
  if (!value) return 'Other'

  return value
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

const COLORS = ['#0284c7', '#0ea5e9', '#38bdf8', '#7dd3fc', '#bae6fd']

export default function AttendeeInsights({ registrations }: Props) {
  const stateMap: Record<string, number> = {}

  registrations.forEach((reg) => {
    const state = reg.state || 'Other'

    stateMap[state] = (stateMap[state] || 0) + 1
  })

  const stateData = Object.entries(stateMap)
    .map(([state, count]) => ({
      state,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)

  const cityMap: Record<string, number> = {}

  registrations.forEach((reg) => {
    const city = reg.city || 'Other'

    cityMap[city] = (cityMap[city] || 0) + 1
  })

  const cityData = Object.entries(cityMap)
    .map(([city, count]) => ({
      city,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)

  const affiliationMap: Record<string, number> = {}

  registrations.forEach((reg) => {
    const affiliation = normalizeText(reg.affiliation)

    affiliationMap[affiliation] = (affiliationMap[affiliation] || 0) + 1
  })

  const affiliationData = Object.entries(affiliationMap)
    .map(([name, count]) => ({
      name,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)

  const uniqueAffiliations = Object.keys(affiliationMap).length

  const designationMap: Record<string, number> = {}

  registrations.forEach((reg) => {
    const designation = normalizeText(reg.designation)

    designationMap[designation] = (designationMap[designation] || 0) + 1
  })

  const designationData = Object.entries(designationMap)
    .map(([name, count]) => ({
      name,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)

  const uniqueDesignations = Object.keys(designationMap).length

  const trendMap: Record<string, number> = {}

  registrations.forEach((reg) => {
    const day = new Date(reg.createdAt).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
    })

    trendMap[day] = (trendMap[day] || 0) + 1
  })

  const trendData = Object.entries(trendMap).map(([date, registrations]) => ({
    date,
    registrations,
  }))

  const uniqueStates = Object.keys(stateMap).length

  const uniqueCities = Object.keys(cityMap).length

  

  return (
    <Card className="p-0 overflow-hidden border-sky-200 shadow-lg shadow-sky-100">
      {/* Header */}
      <div className="border-b border-sky-100 bg-gradient-to-r from-sky-50 to-white p-5">
        <div className="flex items-center gap-2">
          <MapPinned className="h-5 w-5 text-sky-600" />

          <h2 className="font-bold text-slate-900">Attendee Insights</h2>
        </div>

        <p className="mt-1 text-sm text-slate-500">
          Geographic and demographic attendee analytics
        </p>
      </div>

      <div className="space-y-6 p-5">
        {/* KPI Cards */}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-sky-100 bg-gradient-to-br from-white to-sky-50 p-5">
            <p className="text-sm text-slate-500">States Covered</p>

            <p className="mt-2 text-3xl font-bold text-sky-700">
              {uniqueStates}
            </p>
          </div>

          <div className="rounded-xl border border-green-100 bg-gradient-to-br from-white to-green-50 p-5">
            <p className="text-sm text-slate-500">Cities Covered</p>

            <p className="mt-2 text-3xl font-bold text-green-700">
              {uniqueCities}
            </p>
          </div>

          <div className="rounded-xl border border-purple-100 bg-gradient-to-br from-white to-purple-50 p-5">
            <p className="text-sm text-slate-500">Affiliations</p>

            <p className="mt-2 text-3xl font-bold text-purple-700">
              {uniqueAffiliations}
            </p>
          </div>

          <div className="rounded-xl border border-purple-100 bg-gradient-to-br from-white to-purple-50 p-5">
            <p className="text-sm text-slate-500">Designations</p>

            <p className="mt-2 text-3xl font-bold text-purple-700">
              {uniqueDesignations}
            </p>
          </div>
        </div>

        {/* Registration Trend */}

        <div className="rounded-xl border border-sky-100 bg-gradient-to-br from-white via-sky-50/20 to-sky-100/40 p-5">
          <h3 className="mb-4 font-semibold text-slate-900">
            Registration Trend
          </h3>

          <div className="h-[350px]">
            <ResponsiveContainer>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />

                <XAxis
                  dataKey="date"
                  tick={{
                    fill: '#64748b',
                  }}
                />

                <YAxis
                  tick={{
                    fill: '#64748b',
                  }}
                />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="registrations"
                  stroke="#0284c7"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* State + City */}

        <div className="grid gap-6 xl:grid-cols-2">
          <div className="rounded-xl border border-sky-100 bg-white p-5">
            <h3 className="mb-4 font-semibold text-slate-900">Top States</h3>

            <div className="h-[350px]">
              <ResponsiveContainer>
                <BarChart data={stateData}>
                  <XAxis
                    dataKey="state"
                    tick={{
                      fill: '#64748b',
                    }}
                  />

                  <YAxis
                    tick={{
                      fill: '#64748b',
                    }}
                  />

                  <Tooltip />

                  <Bar dataKey="count" fill="#0284c7" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-sky-100 bg-white p-5">
            <h3 className="mb-4 font-semibold text-slate-900">Top Cities</h3>

            <div className="h-[350px]">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={cityData}
                    dataKey="count"
                    nameKey="city"
                    outerRadius={110}
                    innerRadius={50}
                    paddingAngle={3}
                    label
                  >
                    {cityData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          {/* Affiliations */}

          <div className="rounded-xl border border-sky-100 bg-white p-5">
            <div className="mb-4 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-sky-600" />

              <h3 className="font-semibold text-slate-900">Top Affiliations</h3>
            </div>

            <div className="h-[400px]">
              <ResponsiveContainer>
                <BarChart data={affiliationData} layout="vertical">
                  <XAxis type="number" />

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={180}
                    tickFormatter={(value) =>
                      value.length > 25 ? `${value.slice(0, 25)}...` : value
                    }
                  />

                  <Tooltip />

                  <Bar dataKey="count" fill="#0284c7" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Designations */}

          <div className="rounded-xl border border-sky-100 bg-white p-5">
            <div className="mb-4 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-purple-600" />

              <h3 className="font-semibold text-slate-900">Top Designations</h3>
            </div>

            <div className="h-[400px]">
              <ResponsiveContainer>
                <BarChart data={designationData} layout="vertical">
                  <XAxis type="number" />

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={180}
                    tickFormatter={(value) =>
                      value.length > 25 ? `${value.slice(0, 25)}...` : value
                    }
                  />

                  <Tooltip />

                  <Bar dataKey="count" fill="#7c3aed" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Geographic Distribution */}

        <div className="overflow-hidden rounded-xl border border-sky-100 bg-white">
          <div className="border-b border-sky-100 bg-sky-50/50 px-5 py-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-sky-600" />

              <h3 className="font-semibold text-slate-900">
                Geographic Distribution
              </h3>
            </div>
          </div>

          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-sky-100">
                  <th className="px-5 py-3 text-left font-semibold text-slate-700">
                    State
                  </th>

                  <th className="px-5 py-3 text-right font-semibold text-slate-700">
                    Registrations
                  </th>
                </tr>
              </thead>

              <tbody>
                {stateData.map((item, index) => (
                  <tr
                    key={item.state}
                    className={`border-b border-slate-100 ${
                      index % 2 === 0 ? 'bg-white' : 'bg-sky-50/20'
                    }`}
                  >
                    <td className="px-5 py-4 text-slate-800">{item.state}</td>

                    <td className="px-5 py-4 text-right font-semibold text-sky-700">
                      {item.count}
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

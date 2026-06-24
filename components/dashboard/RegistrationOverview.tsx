'use client'

import { Card } from '@/components/ui/card'

import { PieChart as PieChartIcon, Users } from 'lucide-react'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

interface Props {
  registrations: any[]
}

const COLORS = ['#0284c7', '#0ea5e9', '#8b5cf6', '#f59e0b']

export default function RegistrationOverview({ registrations }: Props) {
  const total = registrations.length

  const online = registrations.filter(
    (r) => r.registrationType === 'Online Registration',
  ).length

  const offline = registrations.filter(
    (r) => r.registrationType === 'Offline Registration',
  ).length

  const sponsor = registrations.filter(
    (r) => r.registrationType === 'Sponsor Registration',
  ).length

  const onsite = registrations.filter(
    (r) => r.registrationType === 'On-Spot Registration',
  ).length

  const chartData = [
    {
      name: 'Online Registrations',
      value: online,
      color: '#0284c7',
    },
    {
      name: 'Offline Registrations',
      value: offline,
      color: '#0ea5e9',
    },
    {
      name: 'Sponsor Registrations',
      value: sponsor,
      color: '#8b5cf6',
    },
    {
      name: 'On-Spot Registrations',
      value: onsite,
      color: '#f59e0b',
    },
  ]

  return (
    <Card className="p-0 overflow-hidden border-sky-200 shadow-lg shadow-sky-100">
      {/* Header */}
      <div className="border-b border-sky-100 bg-gradient-to-r from-sky-50 to-white p-5">
        <div className="flex items-center gap-2">
          <PieChartIcon className="h-5 w-5 text-sky-600" />

          <h2 className="font-bold text-slate-900">Registration Overview</h2>
        </div>

        <p className="mt-1 text-sm text-slate-500">
          Registration source distribution
        </p>
      </div>

      <div className="p-5">
        {/* Total KPI */}
        <div className="mb-5 rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50 to-white p-5 text-center">
          <Users className="mx-auto mb-2 h-8 w-8 text-sky-600" />

          <p className="text-sm text-slate-500">Total Registrations</p>

          <p className="mt-2 text-4xl font-bold text-slate-900">{total}</p>
        </div>

        

        {/* Chart */}
        <div className="rounded-xl border border-sky-100 bg-gradient-to-br from-white via-sky-50/20 to-sky-100/40 p-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">
              Registration Sources
            </h3>
          </div>

          <div className="h-[320px]">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={110}
                  innerRadius={55}
                  paddingAngle={3}
                  label
                >
                  {chartData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {chartData.map((item) => (
              <div
                key={item.name}
                className="rounded-lg border border-slate-100 bg-white p-3"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  <span className="text-sm text-slate-600">{item.name}</span>
                </div>

                <p className="mt-2 font-bold text-slate-900">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  )
}

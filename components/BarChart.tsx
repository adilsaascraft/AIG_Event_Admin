"use client"

import * as React from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"

import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

const chartData = [
  { date: "2025-08-01", registrationCount: 14 },
  { date: "2025-08-02", registrationCount: 12 },
  { date: "2025-08-03", registrationCount: 18 },
  { date: "2025-08-04", registrationCount: 25 },
  { date: "2025-08-05", registrationCount: 30 },
  // ...rest of your data
]

const chartConfig = {
  views: { label: "Registrations" },
  registrationCount: { label: "Count", color: "var(--chart-2)" },
} satisfies ChartConfig

export default function BarChartInteractive() {
  const router = useRouter()
  const params = useParams()

  // ✅ dynamically get eventId from the URL
  const eventId = params?.eventId as string

  const [activeChart] =
    React.useState<keyof typeof chartConfig>("registrationCount")

  return (
    <Card className="py-0">
      <CardHeader>
        <div className="pt-4">
          <CardTitle>Registration Trend</CardTitle>
        </div>
      </CardHeader>

      <CardContent className="px-2 sm:p-2">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <BarChart
            accessibilityLayer
            data={chartData}
            margin={{ left: 12, right: 12 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                const date = new Date(value)
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              }}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  className="w-[150px]"
                  nameKey="views"
                  labelFormatter={(value) =>
                    new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  }
                />
              }
            />
            <Bar dataKey={activeChart} fill={`var(--color-${activeChart})`} />
          </BarChart>
        </ChartContainer>
      </CardContent>

      <div className="text-center">
        <p className="text-md pb-2">Did not get enough registrations 🤔?</p>
        <Button
          onClick={() => router.push(`/events/${eventId}/share`)}
          className="mt-2 mb-2 px-4 py-1 bg-sky-800 text-white text-sm rounded hover:bg-sky-900"
        >
          Promote Your Event
        </Button>
      </div>
    </Card>
  )
}

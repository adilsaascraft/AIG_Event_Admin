'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'

import { RadialBarChart, RadialBar, PolarRadiusAxis, Label } from 'recharts'

interface Props {
  printed: number
  pending: number
}

export default function PrintStatusChart({ printed, pending }: Props) {
  const total = printed + pending

  const percentage = total === 0 ? 0 : Math.round((printed / total) * 100)

  const chartData = [
    {
      name: 'Printed',
      value: percentage,
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Printing Progress</CardTitle>
      </CardHeader>

      <CardContent>
        <ChartContainer config={{}} className="h-[350px]">
          <RadialBarChart
            data={chartData}
            startAngle={90}
            endAngle={90 - percentage * 3.6}
            innerRadius={90}
            outerRadius={130}
          >
            <ChartTooltip content={<ChartTooltipContent />} />

            <PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
              <Label
                position="center"
                content={({ viewBox }) => {
                  const polarViewBox = viewBox as {
                    cx?: number
                    cy?: number
                  }

                  if (
                    typeof polarViewBox?.cx !== 'number' ||
                    typeof polarViewBox?.cy !== 'number'
                  ) {
                    return null
                  }

                  return (
                    <text
                      x={polarViewBox.cx}
                      y={polarViewBox.cy}
                      textAnchor="middle"
                    >
                      <tspan
                        x={polarViewBox.cx}
                        y={polarViewBox.cy}
                        className="fill-foreground text-4xl font-bold"
                      >
                        {percentage}%
                      </tspan>

                      <tspan
                        x={polarViewBox.cx}
                        y={polarViewBox.cy + 24}
                        className="fill-muted-foreground text-sm"
                      >
                        Printed
                      </tspan>
                    </text>
                  )
                }}
              />
            </PolarRadiusAxis>

            <RadialBar dataKey="value" cornerRadius={12} />
          </RadialBarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

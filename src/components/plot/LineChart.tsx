import { TrendingUp } from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from 'recharts'

import type { ChartConfig } from '@/components/ui/chart'
import type { WeatherData } from '@prisma/client'
import type { MeasurementDb } from '../../lib/constants/weather'
import type { AxisDomain } from 'recharts/types/util/types'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'

export const description = 'A multiple line chart'

const chartConfig = {
  temperature: {
    label: 'Temperature (°C)',
    color: 'var(--chart-1)',
  },
  humidity: {
    label: 'Humidity (%)',
    color: 'var(--chart-2)',
  },
  surfacePressure: {
    label: 'Surface Pressure (hPa)',
    color: 'var(--chart-3)',
  },
  precipitation: {
    label: 'Precipitation (mm)',
    color: 'var(--chart-4)',
  },
} satisfies ChartConfig

export function ChartLineMultiple({
  data,
  dataPoints,
}: {
  data: Array<Omit<WeatherData, 'timestamp'> & { timestamp: string }>
  dataPoints: Array<MeasurementDb>
}) {
  console.log(dataPoints)
  return (
    <Card>
      <CardHeader>
        <CardTitle>Line Chart - Multiple</CardTitle>
        <CardDescription>January - June 2024</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <LineChart
            accessibilityLayer
            data={data}
            margin={{
              left: 12,
              right: 12,
            }}
            height={200}
          >
            <CartesianGrid height={180} vertical={false} />
            <XAxis
              xAxisId="timestamp"
              dataKey="timestamp"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => value.slice(0, 3)}
            />

            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />

            <YAxis
              yAxisId={'temperature'}
              orientation="left"
              tickLine={false}
              dataKey="temperature"
              tick={false}
              width={0}
              type="number"
              domain={['dataMin - 5', 'dataMax + 5']}
              hide={!dataPoints.includes('temperature')}
            />
            <Line
              dataKey={'temperature'}
              type="monotone"
              xAxisId="timestamp"
              stroke={chartConfig['temperature'].color}
              strokeWidth={2}
              yAxisId={'temperature'}
              dot={false}
            />
            <YAxis
              yAxisId={'humidity'}
              orientation="left"
              tick={false}
              width={0}
              tickLine={false}
              type="number"
              domain={['dataMin - 5', 'dataMax + 5']}
              hide={!dataPoints.includes('humidity')}
            />
            <Line
              dataKey={'humidity'}
              type="monotone"
              xAxisId="timestamp"
              stroke={chartConfig['humidity'].color}
              strokeWidth={2}
              yAxisId={'humidity'}
              dot={false}
            />
            <YAxis
              yAxisId={'surfacePressure'}
              orientation="left"
              tick={false}
              width={0}
              tickLine={false}
              type="number"
              domain={['dataMin - 5', 'dataMax + 5']}
              hide={!dataPoints.includes('surfacePressure')}
            />
            <Line
              dataKey={'surfacePressure'}
              type="monotone"
              xAxisId="timestamp"
              stroke={
                chartConfig['surfacePressure'].color || 'var(--foreground)'
              }
              strokeWidth={2}
              yAxisId={'surfacePressure'}
              dot={false}
            />
            <YAxis
              yAxisId={'precipitation'}
              orientation="left"
              tick={false}
              width={0}
              tickLine={false}
              type="number"
              domain={[0, 'dataMax + 1']}
              hide={!dataPoints.includes('precipitation')}
            />
            <Line
              dataKey={'precipitation'}
              type="monotone"
              xAxisId="timestamp"
              stroke={chartConfig['precipitation'].color}
              strokeWidth={2}
              yAxisId={'precipitation'}
              dot={false}
            />

            {dataPoints.length > 0 && (
              <ReferenceLine
                xAxisId="timestamp"
                yAxisId={dataPoints[0] ?? undefined}
                stroke="var(--primary)"
                x={data.find((d) => d.isForecast)?.timestamp.toString()}
              />
            )}
          </LineChart>
        </ChartContainer>
      </CardContent>
      <CardFooter></CardFooter>
    </Card>
  )
}

import { queryOptions } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { getForecast } from '../server/weather/forecast'

export const weatherKeys = {
  all: ['weather'] as const,
  forecast: (location: string) =>
    [...weatherKeys.all, 'forecast', location] as const,
}

export const weatherForecastQuery = () =>
  queryOptions({
    queryKey: weatherKeys.forecast('current'),
    queryFn: async () => {
      const response = await getForecast()
      return response.map((item) => ({
        ...item,
        timestamp: dayjs(item.timestamp).format('YYYY-MM-DD HH:mm'),
      }))
    },
  })

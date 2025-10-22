import { createServerFn } from '@tanstack/react-start'
import dayjs from 'dayjs'
import { withProfile } from '../middleware/authenticated'
import { measurementsWeatherApi } from '../../lib/constants/weather'
import type { MeasurementWeatherApi } from '../../lib/constants/weather'
import type { WeatherData } from '@prisma/client'

const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast'

type ForecastParams = {
  latitude: number
  longitude: number
  hourly?: ReadonlyArray<MeasurementWeatherApi>
  past_days?: number
  forecast_days?: number
}
export type ForecastResponse = {
  latitude: number
  longitude: number
  generationtime_ms: number
  utc_offset_seconds: number
  timezone: string
  elevation: number
  hourly_units: Partial<Record<MeasurementWeatherApi, string>>
  hourly: { time: Array<string> } & Record<MeasurementWeatherApi, Array<number>>
}

const LOCATION_OFFSET = 0.01 // degrees, approximately 1.11 km (1 degree = 111 km)
export const getForecast = createServerFn({ method: 'GET' })
  .middleware([withProfile])
  .handler(async ({ context }) => {
    const params: ForecastParams = {
      latitude: context.profile.latitude,
      longitude: context.profile.longitude,
      hourly: measurementsWeatherApi,
      past_days: 3,
      forecast_days: 3,
    }
    // TODO refactor
    // TODO perhaps redis for 'latest' weather, in front of db cache
    async function getDataFromDb() {
      const results = await context.prisma.weatherData.findMany({
        where: {
          AND: [
            {
              latitude: {
                gte: context.profile.latitude - LOCATION_OFFSET,
                lte: context.profile.latitude + LOCATION_OFFSET,
              },
            },
            {
              longitude: {
                gte: context.profile.longitude - LOCATION_OFFSET,
                lte: context.profile.longitude + LOCATION_OFFSET,
              },
            },
            {
              timestamp: {
                gte: dayjs().subtract(3, 'day').toDate(),
              },
            },
          ],
        },
        orderBy: {
          timestamp: 'asc',
        },
      })
      return results
    }
    const lastFetch = dayjs(context.profile.lastFetchedAt)

    if (lastFetch.isAfter(dayjs().subtract(6, 'hour'))) {
      console.log(
        `Last fetch at ${lastFetch} (${dayjs(lastFetch).diff(dayjs(), 'hour')} hours ago), using cached data`,
      )
      const dbData = await getDataFromDb()
      return dbData
    }
    console.log(
      `Last fetch at ${lastFetch} (${dayjs(lastFetch).diff(dayjs(), 'hour')} hours ago), fetching new data from weather API`,
    )

    // transform dbData.results into
    const queryString = new URLSearchParams(params as any).toString()
    const response = await fetch(`${WEATHER_API_URL}?${queryString}`)
    if (!response.ok) {
      throw new Error('Failed to fetch weather data')
    }
    const weatherData = (await response.json()) as ForecastResponse

    // Store fetched data into the database
    const joinedWeatherData: Array<
      Omit<WeatherData, 'id' | 'createdAt' | 'updatedAt'>
    > = weatherData.hourly.time.map((time, index) => ({
      latitude: weatherData.latitude,
      longitude: weatherData.longitude,
      timestamp: dayjs(time).toDate(),
      isForecast: dayjs(time).isAfter(new Date()),
      humidity: weatherData.hourly.relative_humidity_2m[index],
      temperature: weatherData.hourly.temperature_2m[index],
      weatherCode: weatherData.hourly.weather_code[index],
      precipitation: weatherData.hourly.precipitation[index],
      precipitationProbability:
        weatherData.hourly.precipitation_probability[index],
      surfacePressure: weatherData.hourly.surface_pressure[index],
    }))
    const transactionResult = await context.prisma.$transaction(
      async (prisma) => {
        // nuke old data in the location range and time range
        // Then insert new data to avoid many update queries
        // Not super efficient but better than doing a separate update/create for each entry
        await prisma.weatherData.deleteMany({
          where: {
            AND: [
              {
                latitude: {
                  gte: context.profile.latitude - LOCATION_OFFSET,
                  lte: context.profile.latitude + LOCATION_OFFSET,
                },
              },
              {
                longitude: {
                  gte: context.profile.longitude - LOCATION_OFFSET,
                  lte: context.profile.longitude + LOCATION_OFFSET,
                },
              },
              {
                timestamp: {
                  gte: dayjs(joinedWeatherData[0].timestamp).toDate(),
                },
              },
            ],
          },
        })
        const createNewData = await prisma.weatherData.createManyAndReturn({
          data: joinedWeatherData,
        })
        return createNewData
      },
    )

    // log last fetched time
    await context.prisma.profile.update({
      where: { id: context.profile.id },
      data: { lastFetchedAt: new Date() },
    })
    return transactionResult
  })

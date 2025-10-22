import { useSuspenseQuery } from '@tanstack/react-query'
import { weatherForecastQuery } from '../../query/weather'
import { measurementsDb } from '../../lib/constants/weather'
import { useLocalStorageState } from '../../lib/localStorageState'
import { ToggleGroup, ToggleGroupItem } from '../ui/toggle-group'
import { ChartLineMultiple } from './LineChart'
import type { MeasurementDb } from '../../lib/constants/weather'

type Props = {}
const PlotSelect = ({
  selectedGraphs,
  setSelectedGraphs,
}: {
  selectedGraphs: Array<MeasurementDb>
  setSelectedGraphs: (graphs: Array<MeasurementDb>) => void
}) => {
  return (
    <ToggleGroup
      type="multiple"
      variant={'outline'}
      value={selectedGraphs}
      onValueChange={(value) => {
        setSelectedGraphs(value)
      }}
    >
      {measurementsDb.map((measurement) => {
        return (
          <ToggleGroupItem key={measurement} value={measurement}>
            {measurement}
          </ToggleGroupItem>
        )
      })}
    </ToggleGroup>
  )
}
export const WeatherPlot = (props: Props) => {
  const data = useSuspenseQuery(weatherForecastQuery())
  const [selectedGraphs, setSelectedGraphs] = useLocalStorageState<
    Array<MeasurementDb>
  >('selectedGraphs', measurementsDb, [])

  return (
    <div className="w-full">
      <PlotSelect
        selectedGraphs={selectedGraphs}
        setSelectedGraphs={setSelectedGraphs}
      />
      <div>
        <ChartLineMultiple dataPoints={selectedGraphs} data={data.data} />
      </div>
    </div>
  )
}

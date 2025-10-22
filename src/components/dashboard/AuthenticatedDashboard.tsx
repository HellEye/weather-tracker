import { useSuspenseQuery } from '@tanstack/react-query'
import { User } from 'lucide-react'
import { weatherForecastQuery } from '../../query/weather'
import { Button } from '../ui/button'
import { Typography } from '../ui/typography'
import { WeatherPlot } from '../plot/WeatherPlot'

interface AuthenticatedDashboardProps {
  user: {
    name?: string | null
    email?: string | null
  }
}

export function AuthenticatedDashboard({ user }: AuthenticatedDashboardProps) {
  const weather = useSuspenseQuery(weatherForecastQuery())

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-2 mb-4">
          <User className="w-8 h-8 text-blue-500" />
          <Typography type="h1">
            Welcome back, {user.name || 'User'}!
          </Typography>
        </div>
        <p className="text-lg text-muted-foreground mb-8">
          Ready to track your mood and weather patterns?
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 border rounded-lg">
          <h2 className="text-xl font-semibold mb-4">Quick Entry</h2>
          <p className="text-muted-foreground mb-4">
            Log your current mood and weather conditions
          </p>
          <Button className="w-full">New Entry</Button>
        </div>

        <div className="p-6 border rounded-lg">
          <h2 className="text-xl font-semibold mb-4">View Analytics</h2>
          <p className="text-muted-foreground mb-4">
            Explore your mood and weather correlations
          </p>
          <Button variant="outline" className="w-full">
            View Dashboard
          </Button>
        </div>
      </div>

      <div className="mt-12 p-6 ">
        <WeatherPlot />
      </div>
    </div>
  )
}

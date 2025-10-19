import { Link } from '@tanstack/react-router'
import { Cloud, Heart, TrendingUp } from 'lucide-react'
import { Button } from '../ui/button'

export function UnauthenticatedLanding() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Weather Mood Tracker</h1>
        <p className="text-xl text-muted-foreground mb-8">
          Discover how weather affects your mood and well-being
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/auth/register">
            <Button size="lg">Get Started</Button>
          </Link>
          <Link to="/auth/login">
            <Button variant="outline" size="lg">
              Sign In
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mt-16">
        <div className="text-center">
          <Cloud className="w-12 h-12 text-blue-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Track Weather</h3>
          <p className="text-muted-foreground">
            Log current weather conditions including temperature, humidity, and
            pressure
          </p>
        </div>
        <div className="text-center">
          <Heart className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Record Mood</h3>
          <p className="text-muted-foreground">
            Document your feelings and emotional state throughout different
            weather patterns
          </p>
        </div>
        <div className="text-center">
          <TrendingUp className="w-12 h-12 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Analyze Patterns</h3>
          <p className="text-muted-foreground">
            Discover correlations between specific weather metrics and your mood
          </p>
        </div>
      </div>
    </div>
  )
}

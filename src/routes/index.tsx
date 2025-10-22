import { createFileRoute, useRouteContext } from '@tanstack/react-router'
import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { authClient } from '../lib/auth'
import { AuthenticatedDashboard } from '../components/dashboard/AuthenticatedDashboard'
import { UnauthenticatedLanding } from '../components/dashboard/UnauthenticatedLanding'
import { sessionQueryParams } from '../lib/auth-hooks'

export const Route = createFileRoute('/')({
  component: App,
  // wrapInSuspense: true,
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(sessionQueryParams())
  },
  pendingComponent: () => (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="text-lg">Loading...</div>
    </div>
  ),
})

function App() {
  const sessionQ = useSuspenseQuery(sessionQueryParams())

  if (!sessionQ.data?.user) {
    return <UnauthenticatedLanding />
  }

  return <AuthenticatedDashboard user={sessionQ.data.user} />
}

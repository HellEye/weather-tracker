import { createFileRoute, redirect } from '@tanstack/react-router'
import { authClient } from '../lib/auth'

export const Route = createFileRoute('/_authed')({
  beforeLoad: async ({ context }) => {
    const session = context.session
    if (!session) {
      throw redirect({ to: '/auth/login' })
    }
    return { session }
  },
})

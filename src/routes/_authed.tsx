import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_authed')({
  beforeLoad: ({ context }) => {
    const session = context.session
    if (!session) {
      throw redirect({ to: '/auth/login' })
    }
    return { session }
  },
})

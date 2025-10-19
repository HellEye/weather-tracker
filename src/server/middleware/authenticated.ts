import { createMiddleware } from '@tanstack/react-start'
import { setResponseStatus } from '@tanstack/react-start/server'
import { auth } from '../../../auth'
import { parseCookieHeader } from '../../lib/cookies'
import { withPrisma } from './prisma'

export const isAuthed = createMiddleware()
  .middleware([withPrisma])
  .server(async (opt) => {
    const session = await auth.api.getSession({ headers: opt.request.headers })
    if (!session?.user) {
      setResponseStatus(401)
      throw new Error('Unauthorized')
    }
    return opt.next({
      context: {
        ...opt.context,
        session,
      },
    })
  })

export const withProfile = createMiddleware()
  .middleware([isAuthed])
  .server(async (opt) => {
    const cookies = parseCookieHeader(opt.request.headers.get('cookie') || '')
    const profileId = parseInt(cookies.profile)
    if (!cookies.profile || isNaN(profileId)) {
      setResponseStatus(400)
      throw new Error('No profile selected')
    }
    const profile = await opt.context.prisma.profile.findUnique({
      where: { id: profileId },
    })
    return opt.next({
      context: {
        ...opt.context,
        profile,
      },
    })
  })

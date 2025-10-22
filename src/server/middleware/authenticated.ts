import { createMiddleware } from '@tanstack/react-start'
import { setResponseStatus } from '@tanstack/react-start/server'
import { auth } from '../../../auth'
import { parseCookieHeader } from '../../lib/cookies'
import { PROFILE_COOKIE_NAME } from '../../lib/constants/cookies'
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
    const profileId = parseInt(cookies[PROFILE_COOKIE_NAME])
    let profile = null
    if (!profileId || isNaN(profileId)) {
      // find first profile (should always exist right after registration, see auth.ts hooks)
      profile = await opt.context.prisma.profile.findFirst({
        where: { userId: opt.context.session.user.id },
      })
    } else {
      profile = await opt.context.prisma.profile.findUnique({
        where: { id: profileId },
      })
    }
    if (!profile) {
      setResponseStatus(400)
      throw new Error('Profile not found')
    }
    return opt.next({
      context: {
        ...opt.context,
        profile,
      },
    })
  })

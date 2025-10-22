import { queryOptions } from '@tanstack/react-query'
import { PROFILE_COOKIE_NAME } from '../../lib/constants/cookies'
import { setCookie } from '../../lib/cookies'
import { getCurrentProfile, getProfiles } from '../../server/profiles'

export const profileKeys = {
  all: ['profiles'] as const,
  list: () => [...profileKeys.all, 'list'] as const,
  current: () => [...profileKeys.all, 'current'] as const,
}

export const listProfilesQuery = () =>
  queryOptions({
    queryKey: profileKeys.list(),
    queryFn: async () => await getProfiles(),
  })

export const currentProfileQuery = () => {
  return queryOptions({
    queryKey: profileKeys.current(),
    queryFn: async () => {
      const profile = await getCurrentProfile()
      setCookie(PROFILE_COOKIE_NAME, String(profile.id), 7)
      return profile
    },
  })
}

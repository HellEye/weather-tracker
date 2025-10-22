import { useRouteContext } from '@tanstack/react-router'
import { PROFILE_COOKIE_NAME } from '../../lib/constants/cookies'
import { setCookie } from '../../lib/cookies'
import { profileKeys } from './profiles'
import type { Profile } from '@prisma/client'

export const useSelectProfile = () => {
  const queryClient = useRouteContext({
    from: '__root__',
  }).queryClient
  const setProfile = (profile: Profile) => {
    setCookie(PROFILE_COOKIE_NAME, String(profile.id), 7)
    queryClient.setQueryData(profileKeys.current(), profile)
    queryClient.invalidateQueries({ queryKey: profileKeys.current() })
  }
  return { setProfile }
}

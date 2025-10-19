import { queryOptions } from '@tanstack/react-query'
import { getProfiles } from '../server/profiles'

export const profileKeys = {
  all: ['profiles'] as const,
  list: () => [...profileKeys.all, 'list'] as const,
}

export const listProfilesQuery = () =>
  queryOptions({
    queryKey: profileKeys.list(),
    queryFn: async () => await getProfiles(),
  })

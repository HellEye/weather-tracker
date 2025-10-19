import { createIsomorphicFn, createServerFn } from '@tanstack/react-start'
import { createAuthClient } from 'better-auth/react'
import { auth } from '../../auth'
import { getRequest } from '@tanstack/react-start/server'

export const authClient = createAuthClient({
  baseURL: 'http://localhost:3000/api/auth',
})

export const getAuthSession = createIsomorphicFn()
  .server(async () => {
    return auth.api.getSession(getRequest())
  })
  .client(async () => {
    return authClient.getSession().then((res) => res.data)
  })

import {
  queryOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { authClient, getAuthSession } from './auth'

interface LoginData {
  email: string
  password: string
}

interface RegisterData {
  name: string
  email: string
  password: string
}

export function useLogin() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (credentials: LoginData) => {
      const result = await authClient.signIn.email({
        email: credentials.email,
        password: credentials.password,
      })

      if (result.error) {
        throw new Error(result.error.message || 'Login failed', {
          cause: result.error,
        })
      }

      return result
    },
    onSuccess: () => {
      // Invalidate and refetch session data
      queryClient.invalidateQueries({ queryKey: ['session'] })
      router.navigate({ to: '/' })
    },
  })
}

export function useRegister() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userData: RegisterData) => {
      const result = await authClient.signUp.email({
        name: userData.name,
        email: userData.email,
        password: userData.password,
      })

      if (result.error) {
        throw new Error(result.error.message || 'Registration failed', {
          cause: result.error,
        })
      }

      return result
    },
    onSuccess: () => {
      // Invalidate and refetch session data
      queryClient.invalidateQueries({ queryKey: ['session'] })
      router.navigate({ to: '/' })
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await authClient.signOut()
    },
    onSuccess: () => {
      // Clear all cached data and refetch session
      queryClient.clear()
      window.location.href = '/'
    },
  })
}
export const authKeys = {
  base: ['auth'] as const,
  session: () => [...authKeys.base, 'session'] as const,
}
export function sessionQueryParams() {
  return queryOptions({
    queryKey: authKeys.session(),
    queryFn: () => getAuthSession(),
  })
}

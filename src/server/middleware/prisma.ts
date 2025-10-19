import { createMiddleware } from '@tanstack/react-start'
import { prisma } from '@/db'

export const withPrisma = createMiddleware().server((opt) => {
  return opt.next({
    context: {
      prisma,
    },
  })
})

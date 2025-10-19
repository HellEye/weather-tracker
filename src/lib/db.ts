import { Prisma } from '@prisma/client'
import { notFound } from '@tanstack/react-router'
import { setResponseStatus } from '@tanstack/react-start/server'

export const prismaError = (name: string) => (error: unknown) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        setResponseStatus(409)
        throw new Error('Unique constraint failed')
      case 'P2025':

      // throw notFound({ data: `${name} not found` })
      default:
        throw new Error('Database error', { cause: error })
    }
  }
}

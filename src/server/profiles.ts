import { createServerFn, json } from '@tanstack/react-start'
import z from 'zod'
import {
  getRequestHeader,
  getRequestHeaders,
} from '@tanstack/react-start/server'
import { prismaError } from '../lib/db'
import { parseCookieHeader } from '../lib/cookies'
import { isAuthed, withProfile } from './middleware/authenticated'

const createProfileSchema = z.object({
  userId: z.string().min(1),
  name: z.string().min(1).max(100),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
})
export const createProfile = createServerFn({ method: 'POST' })
  .inputValidator(createProfileSchema)
  .middleware([isAuthed])
  .handler(async ({ context, data }) => {
    const newProfile = await context.prisma.profile.create({
      data: {
        userId: context.session.user.id,
        name: data.name,
        latitude: data.latitude,
        longitude: data.longitude,
      },
    })
    return json(newProfile, { status: 201 })
  })

const editProfileSchema = z.object({
  name: z.string().min(1).max(100),
  id: z.number().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
})
export const editProfile = createServerFn({ method: 'POST' })
  .inputValidator(editProfileSchema)
  .middleware([isAuthed])
  .handler(async ({ context, data }) => {
    const updatedProfile = await context.prisma.profile
      .update({
        where: { id: data.id },
        data: {
          name: data.name,
          latitude: data.latitude,
          longitude: data.longitude,
        },
      })
      .catch(prismaError('Profile'))
    return updatedProfile
  })

const deleteProfileSchema = z.object({
  id: z.number().min(1),
})
export const deleteProfile = createServerFn({ method: 'POST' })
  .inputValidator(deleteProfileSchema)
  .middleware([isAuthed])
  .handler(async ({ context, data }) => {
    await context.prisma.profile
      .delete({
        where: { id: data.id },
      })
      .catch(prismaError('Profile'))
    return { success: true }
  })

export const getProfiles = createServerFn({ method: 'GET' })
  .middleware([isAuthed])
  .handler(async ({ context }) => {
    const profiles = await context.prisma.profile.findMany({
      where: { userId: context.session.user.id },
      orderBy: { name: 'asc' },
    })
    return profiles
  })

export const getCurrentProfile = createServerFn({ method: 'GET' })
  .middleware([withProfile])
  .handler(async ({ context }) => {
    return context.profile
  })

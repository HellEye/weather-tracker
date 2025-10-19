import { createServerFn, json } from '@tanstack/react-start'
import z from 'zod'
import { prismaError } from '../lib/db'
import { isAuthed } from './middleware/authenticated'

const createProfileSchema = z.object({
  userId: z.string().min(1),
  name: z.string().min(1).max(100),
})
export const createProfile = createServerFn({ method: 'POST' })
  .inputValidator(createProfileSchema)
  .middleware([isAuthed])
  .handler(async ({ context, data }) => {
    const newProfile = await context.prisma.profile.create({
      data: {
        userId: context.session.user.id,
        name: data.name,
      },
    })
    return json(newProfile, { status: 201 })
  })

const editProfileSchema = z.object({
  name: z.string().min(1).max(100),
  id: z.number().min(1),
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

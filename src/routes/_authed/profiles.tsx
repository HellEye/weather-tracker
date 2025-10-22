import { useForm } from '@tanstack/react-form'
import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, useRouteContext } from '@tanstack/react-router'
import { useState } from 'react'
import z from 'zod'
import { Box } from '../../components/ui/box'
import { Button } from '../../components/ui/button'
import { FieldGroup } from '../../components/ui/field'
import { FormField } from '../../components/ui/form-field'
import { Typography } from '../../components/ui/typography'
import { useGeoLocation } from '../../lib/geo'
import {
  currentProfileQuery,
  listProfilesQuery,
} from '../../query/profiles/profiles'
import { createProfile, editProfile } from '../../server/profiles'
import type { QueryOptionsResult } from '../../query/types'

type Profile = QueryOptionsResult<typeof listProfilesQuery>[number]
export const Route = createFileRoute('/_authed/profiles')({
  component: RouteComponent,

  loader: ({ context }) => {
    context.queryClient.prefetchQuery(listProfilesQuery())
  },
})
function ProfilesList({
  profiles,
  onEdit,
}: {
  profiles: Array<Profile>
  onEdit: (profile: Profile) => void
}) {
  const currentProfile = useSuspenseQuery(currentProfileQuery())
  return profiles.map((profile) => (
    <Box
      key={profile.id}
      variant="outlined"
      className="p-4 mb-4 flex justify-between items-center"
    >
      <div className="flex flex-row gap-2 items-baseline">
        <Typography type="h3">{profile.name}</Typography>
        {currentProfile.data.id === profile.id && (
          <Typography type="sm">(Current Profile)</Typography>
        )}
      </div>
      <div>
        <Button onClick={() => onEdit(profile)}>Edit</Button>
      </div>
    </Box>
  ))
}
const formSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
})
function EditProfile({
  profile,
  onSuccess,
}: {
  profile?: Profile
  onSuccess?: () => void
}) {
  const ctx = useRouteContext({ from: '/_authed/profiles' })
  const { readBrowserLocation } = useGeoLocation()
  const changeProfileMutation = useMutation({
    mutationFn: async (data: {
      name: string
      latitude: number
      longitude: number
    }) => {
      console.log({ profile, data })
      if (profile) {
        return editProfile({
          data: {
            id: profile.id,
            name: data.name,
            latitude: data.latitude,
            longitude: data.longitude,
          },
        })
      }
      return createProfile({
        data: {
          userId: ctx.session.user.id,
          name: data.name,
          latitude: data.latitude,
          longitude: data.longitude,
        },
      })
    },
    onSuccess: () => {
      ctx.queryClient.invalidateQueries({
        queryKey: listProfilesQuery().queryKey,
      })
      onSuccess?.()
    },
  })
  const form = useForm({
    defaultValues: {
      name: profile?.name || '',
      latitude: profile?.latitude || 0,
      longitude: profile?.longitude || 0,
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: ({ value }) => {
      console.log('submitting', { value })
      changeProfileMutation.mutate({
        name: value.name,
        latitude: value.latitude,
        longitude: value.longitude,
      })
    },
    onSubmitInvalid: (args) => {
      console.log('invalid', args)
    },
  })

  const readLocation = async () => {
    const coords = await readBrowserLocation()
    if (coords) {
      form.setFieldValue('latitude', coords.latitude)
      form.setFieldValue('longitude', coords.longitude)
    }
  }
  return (
    <Box variant="outlined" className="p-4 mb-4 flex flex-col gap-8">
      <Typography type="h3">
        {profile ? 'Edit Profile' : 'Create New Profile'}
      </Typography>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          console.log('form submit')
          form.handleSubmit()
        }}
      >
        <FieldGroup className="flex flex-col gap-4">
          <form.Field
            name="name"
            children={(field) => (
              <FormField field={field} label="Profile Name" />
            )}
          />
          <div className="flex gap-8 items-end flex-col md:flex-row">
            <form.Field
              name="latitude"
              children={(field) => (
                <FormField type="number" field={field} label="Latitude" />
              )}
            />
            <form.Field
              name="longitude"
              children={(field) => (
                <FormField type="number" field={field} label="Longitude" />
              )}
            />
            <div className="flex flex-col gap-2">
              <Button onClick={readLocation}>Read current location</Button>
            </div>
          </div>

          <Button
            className="max-w-40"
            type="submit"
            disabled={changeProfileMutation.isPending}
          >
            {changeProfileMutation.isPending
              ? 'Saving...'
              : profile
                ? 'Save Changes'
                : 'Create Profile'}
          </Button>
        </FieldGroup>
      </form>
    </Box>
  )
}

function RouteComponent() {
  const profiles = useSuspenseQuery(listProfilesQuery())
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const onEditProfile = (profile?: Profile) => {
    setEditingProfile(profile || null)
    setIsEditing(true)
  }
  const onCancelEdit = () => {
    setEditingProfile(null)
    setIsEditing(false)
  }
  return (
    <div className="px-16 py-8 w-full flex justify-center">
      <Box variant="outlined" size="lg" className="flex flex-col gap-8">
        <Box variant="muted">
          <Typography type="h1">Profiles</Typography>
          <Typography>Edit your profiles</Typography>
        </Box>
        <div>
          {profiles.data.length === 0 ? (
            <Typography type="h3" className="text-center">
              No profiles found
            </Typography>
          ) : (
            <ProfilesList profiles={profiles.data} onEdit={onEditProfile} />
          )}
        </div>
        {isEditing && (
          <EditProfile
            profile={editingProfile || undefined}
            onSuccess={onCancelEdit}
          />
        )}
        <Button
          className="self-center"
          onClick={isEditing ? onCancelEdit : () => onEditProfile()}
        >
          {isEditing ? 'Cancel' : 'Add Profile'}
        </Button>
      </Box>
    </div>
  )
}

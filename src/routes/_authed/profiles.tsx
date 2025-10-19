import { createFileRoute, useRouteContext } from '@tanstack/react-router'
import { listProfilesQuery } from '../../query/profiles'
import {
  useMutation,
  useQuery,
  useSuspenseQuery,
  type QueryFunction,
  type UseQueryResult,
} from '@tanstack/react-query'
import { Box } from '../../components/ui/box'
import { Typography } from '../../components/ui/typography'
import type { QueryOptionsResult } from '../../query/types'
import { Button } from '../../components/ui/button'
import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { FormField } from '../../components/ui/form-field'
import { createProfile, editProfile } from '../../server/profiles'
import z from 'zod'
import { FieldGroup } from '../../components/ui/field'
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
  profiles: Profile[]
  onEdit: (profile: Profile) => void
}) {
  return profiles.map((profile) => (
    <Box
      key={profile.id}
      variant="outlined"
      className="p-4 mb-4 flex justify-between items-center"
    >
      <div>
        <Typography type="h3">{profile.name}</Typography>
      </div>
      <div>
        <Button onClick={() => onEdit(profile)}>Edit</Button>
      </div>
    </Box>
  ))
}
const formSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
})
function EditProfile({
  profile,
  onSuccess,
}: {
  profile?: Profile
  onSuccess?: () => void
}) {
  const ctx = useRouteContext({ from: '/_authed/profiles' })
  const changeProfileMutation = useMutation({
    mutationFn: async (data: { name: string }) => {
      console.log({ profile, data })
      if (profile) {
        return editProfile({
          data: {
            id: profile.id,
            name: data.name,
          },
        })
      }
      return createProfile({
        data: {
          userId: ctx.session?.user?.id!,
          name: data.name,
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
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      console.log('submitting', { value })
      changeProfileMutation.mutate({
        name: value.name,
      })
    },
    onSubmitInvalid: (args) => {
      console.log('invalid', args)
    },
  })
  return (
    <Box variant="outlined" className="p-4 mb-4 flex flex-col gap-8">
      <Typography type="h3">
        {profile ? 'Edit Profile' : 'Create New Profile'}
      </Typography>
      <form
        onSubmit={(e) => {
          e.preventDefault()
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
    <div className="px-16 py-8 w-full ">
      <Box variant="outlined" className="flex flex-col gap-8">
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

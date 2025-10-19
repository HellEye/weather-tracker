import { createFileRoute } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { FieldGroup } from '../../components/ui/field'
import { FormField } from '../../components/ui/form-field'
import { Button } from '../../components/ui/button'
import { Link } from '@tanstack/react-router'
import { useRegister } from '../../lib/auth-hooks'

export const Route = createFileRoute('/auth/register')({
  component: Register,
})

const formSchema = z
  .object({
    name: z.string().min(1, 'Name is required').max(100),
    email: z.string().email('Please enter a valid email'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters')
      .max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

function Register() {
  const registerMutation = useRegister()

  const form = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      registerMutation.mutate({
        name: value.name,
        email: value.email,
        password: value.password,
      })
    },
  })

  return (
    <div className="flex flex-col p-8 gap-4 max-w-md mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Create Account</h1>
        <p className="text-muted-foreground mt-2">Sign up to get started</p>
      </div>

      {registerMutation.error && (
        <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md">
          {registerMutation.error.message}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <FieldGroup>
          <form.Field
            name="name"
            children={(field) => (
              <FormField
                field={field}
                label="Full Name"
                placeholder="Enter your full name"
              />
            )}
          />

          <form.Field
            name="email"
            children={(field) => (
              <FormField
                field={field}
                label="Email"
                type="email"
                placeholder="Enter your email"
              />
            )}
          />

          <form.Field
            name="password"
            children={(field) => (
              <FormField
                field={field}
                label="Password"
                type="password"
                placeholder="Create a password"
              />
            )}
          />

          <form.Field
            name="confirmPassword"
            children={(field) => (
              <FormField
                field={field}
                label="Confirm Password"
                type="password"
                placeholder="Confirm your password"
              />
            )}
          />

          <Button
            type="submit"
            className="w-full"
            disabled={registerMutation.isPending}
          >
            {registerMutation.isPending
              ? 'Creating account...'
              : 'Create Account'}
          </Button>
        </FieldGroup>
      </form>

      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link to="/auth/login" className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

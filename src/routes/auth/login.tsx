import { createFileRoute } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { FieldGroup } from '../../components/ui/field'
import { FormField } from '../../components/ui/form-field'
import { Button } from '../../components/ui/button'
import { Link } from '@tanstack/react-router'
import { useLogin } from '../../lib/auth-hooks'
export const Route = createFileRoute('/auth/login')({
  component: Login,
})
const formSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100),
})

function Login() {
  const loginMutation = useLogin()

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      loginMutation.mutate({
        email: value.email,
        password: value.password,
      })
    },
  })

  return (
    <div className="flex flex-col p-8 gap-4 max-w-md mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Welcome Back</h1>
        <p className="text-muted-foreground mt-2">Sign in to your account</p>
      </div>

      {loginMutation.error && (
        <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md">
          {loginMutation.error.message}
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
            name="email"
            children={(field) => (
              <FormField
                field={field}
                label="Email"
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
                placeholder="Enter your password"
                type="password"
              />
            )}
          />

          <Button
            type="submit"
            className="w-full"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? 'Signing in...' : 'Sign In'}
          </Button>
        </FieldGroup>
      </form>

      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          Don't have an account?{' '}
          <Link to="/auth/register" className="text-primary hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}

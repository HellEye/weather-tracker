# AI Coding Agent Instructions

## Project Overview

This is a **weather-mood tracker** application that correlates user mood/feelings with weather conditions. Users submit mood data along with current/forecasted weather, and the app analyzes associations between individual weather metrics (temperature, pressure, humidity) and emotional states. Built with TanStack Start for full-stack React with SSR.

## Architecture & Tech Stack

- **Framework**: TanStack Start with Vite (file-based routing in `src/routes/`)
- **Database**: PostgreSQL with Prisma ORM (`prisma/schema.prisma`)
- **Auth**: Better Auth with Prisma adapter (`auth.ts`)
- **UI**: Shadcn/ui components with Tailwind CSS (New York style)
- **State**: TanStack Query for server state, integrated with SSR
- **Environment**: T3 Env for type-safe environment variables (`src/env.ts`)

## Key Patterns & Conventions

### File-Based Routing

- Routes are auto-generated from `src/routes/` structure
- Use `createFileRoute()` for route components
- Server functions are defined with `createServerFn()` in route files
- Example: `src/routes/demo/prisma.tsx` shows full CRUD with server functions

### Server Functions

```tsx
const getTodos = createServerFn({
  method: 'GET',
}).handler(async () => {
  return await prisma.todo.findMany()
})
```

### Database Access

- Single Prisma instance in `src/db.ts` with dev/prod optimization
- Use `@/db` import alias for database access
- Database commands use `dotenv -e .env.local` prefix

### UI Components

- Use Shadcn with `pnpx shadcn@latest add <component>` (not `npx`)
- Components follow Radix + CVA pattern in `src/components/ui/`
- Aliases: `@/components`, `@/lib/utils`, `@/` for src root

### Environment & Config

- Environment variables defined in `src/env.ts` with Zod validation
- Server vars: `DATABASE_URL`, `WEATHER_SERVICE_URL` (for weather API integration)
- Client vars: `VITE_` prefix required
- Use `import { env } from '@/env'` for type-safe access

## Application Domain

### Core Features

- **Mood Entry**: Users record mood/feelings with timestamps
- **Weather Data**: Fetch current/forecast weather via `WEATHER_SERVICE_URL`
- **Data Association**: Analyze correlations between weather conditions and mood
- **Individual Metrics**: Track temperature, pressure, humidity, etc. separately
- **User Authentication**: Better Auth for personalized mood tracking

### Data Model Considerations

- Weather entries: temperature, pressure, humidity, conditions, timestamp
- Mood entries: mood scale, feelings, notes, timestamp, user association
- Analysis results: correlation coefficients per weather metric
- User profiles: authentication data, preferences

## Development Workflows

### Database Management

```bash
pnpm db:generate   # Generate Prisma client
pnpm db:push      # Push schema changes
pnpm db:migrate   # Run migrations
pnpm db:studio    # Open Prisma Studio
pnpm db:seed      # Run seed script
```

### Development & Build

```bash
pnpm dev          # Start dev server on port 3000
pnpm build        # Build for production
pnpm serve        # Preview production build
pnpm test         # Run Vitest tests (business logic only)
pnpm check        # Format + lint (prettier + eslint)
```

### Testing Strategy

- **Business Logic**: Test weather-mood correlation algorithms with Vitest
- **Data Processing**: Test weather API data parsing and mood analysis
- **No UI Tests**: Focus on core functionality, not component testing
- Test files should be co-located with business logic modules

### TanStack Integration

- Router context includes QueryClient for SSR integration
- Use `setupRouterSsrQueryIntegration()` in router setup
- Server functions automatically integrate with TanStack Query
- DevTools for Router and Query are configured in `__root.tsx`

### React Query Best Practices

**Always use React Query for server state management:**

```tsx
// ✅ Good: Use React Query mutations/queries
const loginMutation = useLogin()
const weatherQuery = useQuery({
  queryKey: weatherKeys.current(),
  queryFn: fetchWeather,
})

// ❌ Avoid: Manual fetch with useState
const [isLoading, setIsLoading] = useState(false)
```

**Use TanStack Start route prefetchers to fill client query cache:**

```tsx
export const Route = createFileRoute('/dashboard')({
  loader: async ({ context }) => {
    await context.queryClient.prefetchQuery({
      queryKey: weatherKeys.current(),
      queryFn: fetchCurrentWeather,
    })
  },
  component: Dashboard,
})
```

**Write queryKey functions separately for reuse:**

```tsx
export const weatherKeys = {
  all: ['weather'] as const,
  current: () => [...weatherKeys.all, 'current'] as const,
  forecast: (days: number) => [...weatherKeys.all, 'forecast', days] as const,
}

// Usage
const weatherQuery = useQuery({
  queryKey: weatherKeys.current(),
  queryFn: fetchCurrentWeather,
})
```

**Centralize mutations in custom hooks:**

```tsx
// src/lib/auth-hooks.ts - example of centralized auth mutations
export const useLogin = () =>
  useMutation({
    mutationFn: async (credentials) => {
      /* ... */
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['session'] })
      router.navigate({ to: '/' })
    },
  })
```

## Project-Specific Notes

- This is an early-stage project initiated with `create-tanstack-start`
- Basic Shadcn components and Better Auth are configured but not fully implemented
- Demo routes in `src/routes/demo/` show TanStack patterns but aren't part of the final app
- Weather API integration is configured via `WEATHER_SERVICE_URL` but routes need implementation
- Authentication flow needs to be built out for user-specific mood tracking
- Deployment will use Vercel's built-in GitHub Actions (no manual deployment config needed)

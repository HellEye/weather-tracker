import { useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Home, LogOut, Menu, Network, User, X } from 'lucide-react'
import { useState } from 'react'
import { sessionQueryParams, useLogout } from '../lib/auth-hooks'
import {
  currentProfileQuery,
  listProfilesQuery,
} from '../query/profiles/profiles'
import { useSelectProfile } from '../query/profiles/selectProfile'
import { ThemeToggle } from './ThemeToggle'
import { Button } from './ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'

const UserMenu = () => {
  const profiles = useSuspenseQuery(listProfilesQuery())
  const currentProfile = useSuspenseQuery(currentProfileQuery())
  const { setProfile } = useSelectProfile()
  return (
    <div className="flex items-center gap-2">
      <User size={16} />
      <DropdownMenu>
        <DropdownMenuTrigger disabled={profiles.data.length < 2}>
          <span className="text-sm">{currentProfile.data.name}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-[200px]">
          <DropdownMenuLabel>Switch Profile</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {profiles.data.map((profile) => (
            <DropdownMenuItem
              key={profile.id}
              onClick={() => setProfile(profile)}
              disabled={profile.id === currentProfile.data.id}
              className={
                profile.id === currentProfile.data.id ? 'font-bold' : ''
              }
            >
              {profile.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)

  const { data: session } = useSuspenseQuery(sessionQueryParams())
  // const { data: session, isPending } = authClient.useSession()
  const logoutMutation = useLogout()

  return (
    <>
      <header className="p-4 flex items-center justify-between bg-gray-800 text-white shadow-lg">
        <div className="flex items-center">
          <button
            onClick={() => setIsOpen(true)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>
          <h1 className="ml-4 text-xl font-semibold">
            <Link to="/">Weather Tracker</Link>
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          {session?.user ? (
            <div className="flex items-center gap-2">
              <UserMenu />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
                className="text-white hover:bg-gray-700"
              >
                <LogOut size={16} />
                {logoutMutation.isPending ? 'Signing Out...' : 'Sign Out'}
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/auth/login">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-gray-700"
                >
                  Sign In
                </Button>
              </Link>
              <Link to="/auth/register">
                <Button variant="outline" size="sm">
                  Sign Up
                </Button>
              </Link>
            </div>
          )}
        </div>
      </header>

      <aside
        className={`fixed top-0 left-0 h-full w-80 bg-gray-900 text-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold">Navigation</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            aria-label="Close menu"
          >
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 p-4 overflow-y-auto">
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors mb-2"
            activeProps={{
              className:
                'flex items-center gap-3 p-3 rounded-lg bg-cyan-600 hover:bg-cyan-700 transition-colors mb-2',
            }}
          >
            <Home size={20} />
            <span className="font-medium">Home</span>
          </Link>

          <Link
            to="/profiles"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors mb-2"
            activeProps={{
              className:
                'flex items-center gap-3 p-3 rounded-lg bg-cyan-600 hover:bg-cyan-700 transition-colors mb-2',
            }}
          >
            <Network size={20} />
            <span className="font-medium">Profiles</span>
          </Link>
        </nav>
      </aside>
    </>
  )
}

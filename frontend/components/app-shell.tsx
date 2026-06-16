'use client'

import { useRouter } from 'next/navigation'
import { LogOut, User, Shield, UserCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useAuthStore } from '@/lib/auth-store'
import { AiselLogo } from '@/components/aisel-logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { toast } from 'sonner'

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const router = useRouter()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    toast.info('Signed out successfully')
    router.replace('/login')
  }

  const initials = user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : 'U'

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top navbar */}
      <header className="h-14 border-b border-border bg-card sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-full flex items-center justify-between">
          <AiselLogo />

          <nav className="flex items-center gap-2">
            <ThemeToggle />
            {user && (
              <Badge
                variant={user.role === 'admin' ? 'default' : 'secondary'}
                className={
                  user.role === 'admin'
                    ? 'bg-brand text-brand-foreground hover:bg-brand/90 gap-1 hidden sm:flex'
                    : 'hidden sm:flex gap-1'
                }
              >
                {user.role === 'admin' ? (
                  <Shield className="size-3" />
                ) : (
                  <User className="size-3" />
                )}
                {user.role === 'admin' ? 'Admin' : 'Clinician'}
              </Badge>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger
                className="relative size-8 rounded-full p-0 inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:opacity-80 transition-opacity"
                aria-label="Account menu"
              >
                <Avatar className="size-8">
                  <AvatarFallback className="bg-brand text-brand-foreground text-xs font-medium">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="flex flex-col gap-0.5 px-2 py-1.5">
                  <span className="text-sm font-medium text-foreground">{user?.email}</span>
                  <span className="text-xs text-muted-foreground capitalize">{user?.role}</span>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => {}}>
                  <UserCircle className="size-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="gap-2 cursor-pointer text-destructive focus:text-destructive"
                  onClick={handleLogout}
                >
                  <LogOut className="size-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
          {children}
        </div>
      </main>
    </div>
  )
}

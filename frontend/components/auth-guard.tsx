'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/auth-store'

interface AuthGuardProps {
  children: React.ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  // Wait for the Zustand persist middleware to rehydrate from localStorage
  // before making any auth decision to avoid SSR/client hydration mismatch.
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated && !isAuthenticated()) {
      router.replace('/login')
    }
  }, [hydrated, isAuthenticated, router])

  // Render nothing until client has rehydrated — avoids mismatch with SSR
  if (!hydrated) return null

  if (!isAuthenticated()) return null

  return <>{children}</>
}

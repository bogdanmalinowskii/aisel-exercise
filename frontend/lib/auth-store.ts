'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from './types'
import { apiRequest, ApiError } from './api-client'

interface AuthStore {
  user: User | null
  token: string | null
  tokenExpiry: number | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: () => boolean
}

function parseTokenExpiry(token: string): number | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1])) as { exp?: number }
    if (typeof payload.exp === 'number') {
      return payload.exp * 1000
    }
    return null
  } catch {
    return null
  }
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      tokenExpiry: null,

      login: async (email: string, password: string) => {
        const response = await apiRequest<{ token: string; user: User }>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        })

        const tokenExpiry = parseTokenExpiry(response.token)
        set({ user: response.user, token: response.token, tokenExpiry })
      },

      logout: () => {
        set({ user: null, token: null, tokenExpiry: null })
      },

      isAuthenticated: () => {
        const { token, tokenExpiry } = get()
        if (!token || !tokenExpiry) return false
        if (Date.now() > tokenExpiry) {
          set({ user: null, token: null, tokenExpiry: null })
          return false
        }
        return true
      },
    }),
    {
      name: 'aisel-auth',
    },
  ),
)

export function handleApiAuthError(error: unknown): void {
  if (error instanceof ApiError && error.status === 401) {
    useAuthStore.getState().logout()
  }
}

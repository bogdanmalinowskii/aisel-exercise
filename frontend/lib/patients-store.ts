'use client'

import { create } from 'zustand'
import type { Patient, SortField, SortOrder, PatientListResponse } from './types'
import { apiRequest, buildQuery, ApiError } from './api-client'
import { useAuthStore, handleApiAuthError } from './auth-store'

interface PatientsStore {
  patients: Patient[]
  total: number
  isLoading: boolean
  error: string | null

  page: number
  limit: number
  search: string
  sortField: SortField
  sortOrder: SortOrder

  setPage: (page: number) => void
  setSearch: (search: string) => void
  setSort: (field: SortField, order: SortOrder) => void
  fetchPatients: () => Promise<void>
  createPatient: (data: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Patient>
  updatePatient: (id: string, data: Partial<Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>>) => Promise<Patient>
  deletePatient: (id: string) => Promise<void>
}

function getToken() {
  return useAuthStore.getState().token
}

function handleError(error: unknown): never {
  handleApiAuthError(error)
  if (error instanceof ApiError && error.status === 403) {
    throw new Error('You do not have permission to perform this action')
  }
  throw error instanceof Error ? error : new Error('Request failed')
}

export const usePatientsStore = create<PatientsStore>()((set, get) => ({
  patients: [],
  total: 0,
  isLoading: false,
  error: null,
  page: 1,
  limit: 10,
  search: '',
  sortField: 'lastName',
  sortOrder: 'asc',

  setPage: (page) => {
    set({ page })
    get().fetchPatients()
  },

  setSearch: (search) => {
    set({ search, page: 1 })
    get().fetchPatients()
  },

  setSort: (sortField, sortOrder) => {
    set({ sortField, sortOrder, page: 1 })
    get().fetchPatients()
  },

  fetchPatients: async () => {
    const { page, limit, search, sortField, sortOrder } = get()
    set({ isLoading: true, error: null })

    try {
      const query = buildQuery({ page, limit, search, sortField, sortOrder })
      const response = await apiRequest<PatientListResponse>(`/patients${query}`, {
        token: getToken(),
      })
      set({ patients: response.data, total: response.total, isLoading: false })
    } catch (err) {
      handleApiAuthError(err)
      set({
        error: err instanceof Error ? err.message : 'Failed to load patients',
        isLoading: false,
      })
    }
  },

  createPatient: async (data) => {
    const previousPatients = get().patients
    const previousTotal = get().total
    const optimistic: Patient = {
      ...data,
      id: `temp-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    set({ patients: [optimistic, ...previousPatients], total: previousTotal + 1 })

    try {
      const created = await apiRequest<Patient>('/patients', {
        method: 'POST',
        body: JSON.stringify(data),
        token: getToken(),
      })
      await get().fetchPatients()
      return created
    } catch (err) {
      set({ patients: previousPatients, total: previousTotal })
      handleError(err)
    }
  },

  updatePatient: async (id, data) => {
    const previousPatients = get().patients
    const optimistic = previousPatients.map((p) =>
      p.id === id
        ? { ...p, ...data, updatedAt: new Date().toISOString() }
        : p,
    )
    set({ patients: optimistic })

    try {
      const updated = await apiRequest<Patient>(`/patients/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
        token: getToken(),
      })
      await get().fetchPatients()
      return updated
    } catch (err) {
      set({ patients: previousPatients })
      handleError(err)
    }
  },

  deletePatient: async (id) => {
    const previousPatients = get().patients
    const previousTotal = get().total
    set({
      patients: previousPatients.filter((p) => p.id !== id),
      total: Math.max(0, previousTotal - 1),
    })

    try {
      await apiRequest<{ ok: true }>(`/patients/${id}`, {
        method: 'DELETE',
        token: getToken(),
      })

      const { page, limit } = get()
      const maxPage = Math.max(1, Math.ceil((previousTotal - 1) / limit))
      if (page > maxPage) set({ page: maxPage })
      await get().fetchPatients()
    } catch (err) {
      set({ patients: previousPatients, total: previousTotal })
      handleError(err)
    }
  },
}))

export type Role = 'admin' | 'user'

export interface User {
  email: string
  role: Role
}

export interface Patient {
  id: string
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
  dob: string // ISO date string YYYY-MM-DD
  createdAt: string
  updatedAt: string
}

export type SortField = 'lastName' | 'firstName' | 'dob' | 'email' | 'createdAt'
export type SortOrder = 'asc' | 'desc'

export interface PatientListResponse {
  data: Patient[]
  page: number
  limit: number
  total: number
}

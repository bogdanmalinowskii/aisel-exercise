'use client'

import { useState, useEffect } from 'react'
import { Plus, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AuthGuard } from '@/components/auth-guard'
import { AppShell } from '@/components/app-shell'
import { PatientsTable } from '@/components/patients-table'
import { PatientFormModal } from '@/components/patient-form-modal'
import { PatientDetailModal } from '@/components/patient-detail-modal'
import { DeletePatientDialog } from '@/components/delete-patient-dialog'
import { useAuthStore } from '@/lib/auth-store'
import { usePatientsStore } from '@/lib/patients-store'
import type { Patient } from '@/lib/types'

export default function PatientsPage() {
  const user = useAuthStore((s) => s.user)
  const { fetchPatients, total, isLoading } = usePatientsStore()
  const isAdmin = user?.role === 'admin'

  // Modal state
  const [formOpen, setFormOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null)

  useEffect(() => {
    fetchPatients()
  }, [fetchPatients])

  const handleView = (patient: Patient) => {
    setSelectedPatient(patient)
    setDetailOpen(true)
  }

  const handleEdit = (patient: Patient) => {
    setEditingPatient(patient)
    setFormOpen(true)
  }

  const handleDelete = (patient: Patient) => {
    setSelectedPatient(patient)
    setDeleteOpen(true)
  }

  const handleAddNew = () => {
    setEditingPatient(null)
    setFormOpen(true)
  }

  const handleFormClose = (open: boolean) => {
    setFormOpen(open)
    if (!open) setEditingPatient(null)
  }

  return (
    <AuthGuard>
      <AppShell>
        {/* Page header */}
        <div className="mb-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="size-8 rounded-lg bg-brand/10 flex items-center justify-center">
                  <Users className="size-4 text-brand" />
                </div>
                <h1 className="text-xl font-semibold text-foreground tracking-tight">
                  Patients
                </h1>
              </div>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                {isLoading
                  ? 'Loading patient records...'
                  : `${total} patient${total !== 1 ? 's' : ''} registered`}
              </p>
            </div>

            {isAdmin && (
              <Button
                onClick={handleAddNew}
                className="bg-brand hover:bg-brand/90 text-brand-foreground gap-2 flex-shrink-0"
              >
                <Plus className="size-4" data-icon="inline-start" />
                <span className="hidden sm:inline">Add patient</span>
                <span className="sm:hidden">Add</span>
              </Button>
            )}
          </div>

          {/* Role indicator banner for non-admins */}
          {!isAdmin && (
            <div className="mt-4 rounded-lg border border-border bg-muted/50 px-4 py-2.5 text-sm text-muted-foreground">
              You are viewing in <span className="font-medium text-foreground">read-only</span> mode.
              Contact an admin to modify patient records.
            </div>
          )}
        </div>

        {/* Table */}
        <PatientsTable
          isAdmin={isAdmin}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

        {/* Modals */}
        <PatientFormModal
          open={formOpen}
          onOpenChange={handleFormClose}
          patient={editingPatient}
        />

        <PatientDetailModal
          open={detailOpen}
          onOpenChange={setDetailOpen}
          patient={selectedPatient}
          canEdit={isAdmin}
          onEdit={(p) => {
            setDetailOpen(false)
            handleEdit(p)
          }}
        />

        <DeletePatientDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          patient={selectedPatient}
        />
      </AppShell>
    </AuthGuard>
  )
}

'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { usePatientsStore } from '@/lib/patients-store'
import type { Patient } from '@/lib/types'
import { cn } from '@/lib/utils'

const patientSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(50, 'Too long'),
  lastName: z.string().min(1, 'Last name is required').max(50, 'Too long'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  phoneNumber: z
    .string()
    .min(1, 'Phone number is required')
    .regex(/^[+\d\s\-().]{6,20}$/, 'Invalid phone number'),
  dob: z
    .string()
    .min(1, 'Date of birth is required')
    .refine((val) => {
      const date = new Date(val)
      return !isNaN(date.getTime()) && date < new Date()
    }, 'Date of birth must be in the past'),
})

type PatientFormData = z.infer<typeof patientSchema>

interface PatientFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  patient?: Patient | null
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p className="text-xs text-destructive mt-1" role="alert">
      {message}
    </p>
  )
}

function FormField({
  label,
  htmlFor,
  error,
  children,
  className,
}: {
  label: string
  htmlFor: string
  error?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </Label>
      {children}
      <FieldError message={error} />
    </div>
  )
}

export function PatientFormModal({
  open,
  onOpenChange,
  patient,
}: PatientFormModalProps) {
  const { createPatient, updatePatient } = usePatientsStore()
  const isEditing = !!patient

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PatientFormData>({
    resolver: zodResolver(patientSchema),
    defaultValues: patient
      ? {
          firstName: patient.firstName,
          lastName: patient.lastName,
          email: patient.email,
          phoneNumber: patient.phoneNumber,
          dob: patient.dob,
        }
      : undefined,
  })

  // Reset form when patient changes
  useEffect(() => {
    if (open) {
      reset(
        patient
          ? {
              firstName: patient.firstName,
              lastName: patient.lastName,
              email: patient.email,
              phoneNumber: patient.phoneNumber,
              dob: patient.dob,
            }
          : { firstName: '', lastName: '', email: '', phoneNumber: '', dob: '' }
      )
    }
  }, [open, patient, reset])

  const onSubmit = async (data: PatientFormData) => {
    try {
      const result =
        isEditing && patient
          ? await updatePatient(patient.id, data)
          : await createPatient(data)

      toast.success(
        isEditing
          ? `${result.firstName} ${result.lastName} updated`
          : `${result.firstName} ${result.lastName} added`,
      )
      onOpenChange(false)
    } catch (err) {
      toast.error((err as Error).message || 'Something went wrong. Please try again.')
    }
  }

  const inputClass = (hasError: boolean) =>
    cn(
      'h-10 transition-colors',
      hasError && 'border-destructive focus-visible:ring-destructive/30'
    )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit patient' : 'Add new patient'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the patient's information below."
              : "Fill in the patient's details. All fields are required."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2" noValidate>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="First name" htmlFor="firstName" error={errors.firstName?.message}>
              <Input
                id="firstName"
                placeholder="Emma"
                aria-invalid={!!errors.firstName}
                {...register('firstName')}
                className={inputClass(!!errors.firstName)}
              />
            </FormField>

            <FormField label="Last name" htmlFor="lastName" error={errors.lastName?.message}>
              <Input
                id="lastName"
                placeholder="Andersen"
                aria-invalid={!!errors.lastName}
                {...register('lastName')}
                className={inputClass(!!errors.lastName)}
              />
            </FormField>
          </div>

          <FormField label="Email address" htmlFor="email" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              placeholder="patient@email.dk"
              autoComplete="off"
              aria-invalid={!!errors.email}
              {...register('email')}
              className={inputClass(!!errors.email)}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Phone number" htmlFor="phoneNumber" error={errors.phoneNumber?.message}>
              <Input
                id="phoneNumber"
                type="tel"
                placeholder="+45 20 12 34 56"
                aria-invalid={!!errors.phoneNumber}
                {...register('phoneNumber')}
                className={inputClass(!!errors.phoneNumber)}
              />
            </FormField>

            <FormField label="Date of birth" htmlFor="dob" error={errors.dob?.message}>
              <Input
                id="dob"
                type="date"
                aria-invalid={!!errors.dob}
                {...register('dob')}
                className={inputClass(!!errors.dob)}
              />
            </FormField>
          </div>

          <DialogFooter className="pt-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-brand hover:bg-brand/90 text-brand-foreground min-w-24"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" data-icon="inline-start" />
                  {isEditing ? 'Saving...' : 'Adding...'}
                </>
              ) : isEditing ? (
                'Save changes'
              ) : (
                'Add patient'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

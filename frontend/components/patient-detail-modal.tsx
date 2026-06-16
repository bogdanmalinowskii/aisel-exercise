'use client'

import { format, differenceInYears, parseISO } from 'date-fns'
import { Mail, Phone, Calendar, Clock, Pencil, UserCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import type { Patient } from '@/lib/types'

interface PatientDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  patient: Patient | null
  canEdit: boolean
  onEdit: (patient: Patient) => void
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex-shrink-0 size-8 rounded-md bg-muted flex items-center justify-center mt-0.5">
        <Icon className="size-4 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{label}</p>
        <p className="text-sm text-foreground mt-0.5 break-all">{value}</p>
      </div>
    </div>
  )
}

export function PatientDetailModal({
  open,
  onOpenChange,
  patient,
  canEdit,
  onEdit,
}: PatientDetailModalProps) {
  if (!patient) return null

  const age = differenceInYears(new Date(), parseISO(patient.dob))
  const dobFormatted = format(parseISO(patient.dob), 'dd MMMM yyyy')
  const createdFormatted = format(new Date(patient.createdAt), 'dd MMM yyyy')
  const updatedFormatted = format(new Date(patient.updatedAt), 'dd MMM yyyy')

  const initials = `${patient.firstName[0]}${patient.lastName[0]}`.toUpperCase()

  // Deterministic color from id
  const colorIndex = parseInt(patient.id, 10) % 5
  const avatarColors = [
    'bg-brand text-brand-foreground',
    'bg-navy text-navy-foreground',
    'bg-success text-success-foreground',
    'bg-warning text-warning-foreground',
    'bg-destructive text-destructive-foreground',
  ]
  const avatarColor = avatarColors[colorIndex] ?? avatarColors[0]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="sr-only">Patient details</DialogTitle>
          <DialogDescription className="sr-only">
            Full record for {patient.firstName} {patient.lastName}
          </DialogDescription>
        </DialogHeader>

        {/* Header */}
        <div className="flex items-center gap-4 pb-4">
          <Avatar className="size-14">
            <AvatarFallback className={`text-base font-semibold ${avatarColor}`}>
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-foreground truncate">
              {patient.firstName} {patient.lastName}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary" className="text-xs gap-1">
                <UserCircle className="size-3" />
                {age} years old
              </Badge>
            </div>
          </div>
          {canEdit && (
            <Button
              size="sm"
              variant="outline"
              className="flex-shrink-0 gap-1.5"
              onClick={() => {
                onOpenChange(false)
                onEdit(patient)
              }}
            >
              <Pencil className="size-3.5" />
              Edit
            </Button>
          )}
        </div>

        <Separator />

        {/* Details */}
        <div className="space-y-4 py-2">
          <DetailRow icon={Mail} label="Email" value={patient.email} />
          <DetailRow icon={Phone} label="Phone" value={patient.phoneNumber} />
          <DetailRow icon={Calendar} label="Date of birth" value={`${dobFormatted} (age ${age})`} />
        </div>

        <Separator />

        {/* Meta */}
        <div className="grid grid-cols-2 gap-4 py-2">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="size-3.5" />
              <span className="text-xs font-medium uppercase tracking-wider">Registered</span>
            </div>
            <p className="text-sm text-foreground">{createdFormatted}</p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="size-3.5" />
              <span className="text-xs font-medium uppercase tracking-wider">Last updated</span>
            </div>
            <p className="text-sm text-foreground">{updatedFormatted}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

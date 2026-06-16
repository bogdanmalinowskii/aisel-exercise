'use client'

import { useState, useCallback, useTransition } from 'react'
import { format, differenceInYears, parseISO } from 'date-fns'
import {
  Search,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  UserRound,
  AlertCircle,
  RefreshCw,
} from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { usePatientsStore } from '@/lib/patients-store'
import type { Patient, SortField, SortOrder } from '@/lib/types'
import { cn } from '@/lib/utils'

const avatarColors = [
  'bg-brand text-brand-foreground',
  'bg-navy text-navy-foreground',
  'bg-success text-success-foreground',
  'bg-warning text-warning-foreground',
  'bg-destructive text-destructive-foreground',
]

function getAvatarColor(id: string) {
  const index = parseInt(id, 10) % avatarColors.length
  return avatarColors[index] ?? avatarColors[0]
}

function SortIcon({ field, currentField, order }: { field: SortField; currentField: SortField; order: SortOrder }) {
  if (field !== currentField) return <ChevronsUpDown className="size-3.5 ml-1 text-muted-foreground" />
  if (order === 'asc') return <ChevronUp className="size-3.5 ml-1 text-brand" />
  return <ChevronDown className="size-3.5 ml-1 text-brand" />
}

function SortableHeader({
  field,
  label,
  currentField,
  order,
  onSort,
  className,
}: {
  field: SortField
  label: string
  currentField: SortField
  order: SortOrder
  onSort: (field: SortField) => void
  className?: string
}) {
  const isActive = field === currentField
  return (
    <TableHead className={cn('whitespace-nowrap', className)}>
      <button
        onClick={() => onSort(field)}
        className={cn(
          'flex items-center text-xs font-medium uppercase tracking-wider transition-colors',
          isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
        )}
        aria-sort={isActive ? (order === 'asc' ? 'ascending' : 'descending') : 'none'}
      >
        {label}
        <SortIcon field={field} currentField={currentField} order={order} />
      </button>
    </TableHead>
  )
}

function PatientRowSkeleton() {
  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-full" />
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3 w-36" />
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden md:table-cell">
        <Skeleton className="h-3.5 w-24" />
      </TableCell>
      <TableCell className="hidden lg:table-cell">
        <Skeleton className="h-3.5 w-20" />
      </TableCell>
      <TableCell className="hidden sm:table-cell">
        <Skeleton className="h-5 w-16 rounded-full" />
      </TableCell>
      <TableCell>
        <Skeleton className="size-8 rounded-md" />
      </TableCell>
    </TableRow>
  )
}

interface PatientsTableProps {
  isAdmin: boolean
  onView: (patient: Patient) => void
  onEdit: (patient: Patient) => void
  onDelete: (patient: Patient) => void
}

export function PatientsTable({ isAdmin, onView, onEdit, onDelete }: PatientsTableProps) {
  const {
    patients,
    total,
    isLoading,
    error,
    page,
    limit,
    search,
    sortField,
    sortOrder,
    setPage,
    setSearch,
    setSort,
    fetchPatients,
  } = usePatientsStore()

  const [searchValue, setSearchValue] = useState(search)
  const [, startTransition] = useTransition()

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value
      setSearchValue(val)
      startTransition(() => {
        setSearch(val)
      })
    },
    [setSearch]
  )

  const handleSort = useCallback(
    (field: SortField) => {
      if (field === sortField) {
        setSort(field, sortOrder === 'asc' ? 'desc' : 'asc')
      } else {
        setSort(field, 'asc')
      }
    },
    [sortField, sortOrder, setSort]
  )

  const totalPages = Math.max(1, Math.ceil(total / limit))
  const startItem = (page - 1) * limit + 1
  const endItem = Math.min(page * limit, total)

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search by name, email, phone..."
            value={searchValue}
            onChange={handleSearchChange}
            className="pl-9 h-9 text-sm"
            aria-label="Search patients"
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground self-end sm:self-auto">
          {!isLoading && !error && (
            <span>
              {total === 0 ? 'No patients' : `${startItem}–${endItem} of ${total}`}
            </span>
          )}
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 flex items-center gap-3">
          <AlertCircle className="size-5 text-destructive flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-destructive">Failed to load patients</p>
            <p className="text-xs text-muted-foreground mt-0.5">{error}</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => fetchPatients()}
            className="flex-shrink-0 gap-1.5"
          >
            <RefreshCw className="size-3.5" />
            Retry
          </Button>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border border-border overflow-hidden bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <SortableHeader
                field="lastName"
                label="Patient"
                currentField={sortField}
                order={sortOrder}
                onSort={handleSort}
              />
              <SortableHeader
                field="email"
                label="Email"
                currentField={sortField}
                order={sortOrder}
                onSort={handleSort}
                className="hidden md:table-cell"
              />
              <TableHead className="hidden lg:table-cell text-xs font-medium uppercase tracking-wider text-muted-foreground">Phone</TableHead>
              <SortableHeader
                field="dob"
                label="Age"
                currentField={sortField}
                order={sortOrder}
                onSort={handleSort}
                className="hidden sm:table-cell"
              />
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              Array.from({ length: limit }).map((_, i) => (
                <PatientRowSkeleton key={i} />
              ))
            ) : patients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-52">
                  <div className="flex flex-col items-center justify-center gap-3 text-center">
                    <div className="size-12 rounded-full bg-muted flex items-center justify-center">
                      <UserRound className="size-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">No patients found</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {search ? 'Try adjusting your search terms.' : 'Add your first patient to get started.'}
                      </p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              patients.map((patient) => {
                const age = differenceInYears(new Date(), parseISO(patient.dob))
                const dobDisplay = format(parseISO(patient.dob), 'dd MMM yyyy')
                const initials = `${patient.firstName[0]}${patient.lastName[0]}`.toUpperCase()
                const avatarColor = getAvatarColor(patient.id)

                return (
                  <TableRow
                    key={patient.id}
                    className="group cursor-pointer hover:bg-muted/30 transition-colors"
                    onClick={() => onView(patient)}
                  >
                    {/* Patient name + email combined for mobile */}
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9 flex-shrink-0">
                          <AvatarFallback className={cn('text-xs font-semibold', avatarColor)}>
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {patient.lastName}, {patient.firstName}
                          </p>
                          <p className="text-xs text-muted-foreground truncate md:hidden">
                            {patient.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground max-w-48 truncate">
                      {patient.email}
                    </TableCell>

                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground whitespace-nowrap">
                      {patient.phoneNumber}
                    </TableCell>

                    <TableCell className="hidden sm:table-cell">
                      <Badge variant="secondary" className="text-xs font-normal">
                        {age} y · {dobDisplay}
                      </Badge>
                    </TableCell>

                    {/* Actions */}
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          className="size-8 inline-flex items-center justify-center rounded-md opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          aria-label={`Actions for ${patient.firstName} ${patient.lastName}`}
                        >
                          <MoreHorizontal className="size-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem
                            className="gap-2 cursor-pointer"
                            onClick={() => onView(patient)}
                          >
                            <Eye className="size-4" />
                            View details
                          </DropdownMenuItem>
                          {isAdmin && (
                            <>
                              <DropdownMenuItem
                                className="gap-2 cursor-pointer"
                                onClick={() => onEdit(patient)}
                              >
                                <Pencil className="size-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="gap-2 cursor-pointer text-destructive focus:text-destructive"
                                onClick={() => onDelete(patient)}
                              >
                                <Trash2 className="size-4" />
                                Delete
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {!isLoading && total > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Rows per page</span>
            <Select
              value={String(limit)}
              onValueChange={(val) => {
                usePatientsStore.setState({ limit: Number(val), page: 1 })
                fetchPatients()
              }}
            >
              <SelectTrigger className="h-8 w-16 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(1)}
              disabled={page === 1}
              className="hidden sm:flex h-8 w-8 p-0 text-xs"
              aria-label="First page"
            >
              «
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className="h-8 px-3 text-xs"
            >
              Previous
            </Button>
            <div className="flex items-center gap-1 px-2">
              <span className="text-sm text-muted-foreground">
                Page <span className="font-medium text-foreground">{page}</span> of{' '}
                <span className="font-medium text-foreground">{totalPages}</span>
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages}
              className="h-8 px-3 text-xs"
            >
              Next
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(totalPages)}
              disabled={page >= totalPages}
              className="hidden sm:flex h-8 w-8 p-0 text-xs"
              aria-label="Last page"
            >
              »
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

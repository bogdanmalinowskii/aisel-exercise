import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator'
import { Type } from 'class-transformer'

const SORT_FIELDS = ['lastName', 'firstName', 'dob', 'email', 'createdAt'] as const
const SORT_ORDERS = ['asc', 'desc'] as const

export type SortField = (typeof SORT_FIELDS)[number]
export type SortOrder = (typeof SORT_ORDERS)[number]

export class QueryPatientsDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 10

  @IsOptional()
  @IsString()
  search?: string

  @IsOptional()
  @IsIn(SORT_FIELDS)
  sortField: SortField = 'lastName'

  @IsOptional()
  @IsIn(SORT_ORDERS)
  sortOrder: SortOrder = 'asc'
}

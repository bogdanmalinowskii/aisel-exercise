import { Injectable, NotFoundException } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { CreatePatientDto } from './dto/create-patient.dto'
import { UpdatePatientDto } from './dto/update-patient.dto'
import { QueryPatientsDto } from './dto/query-patients.dto'
import { toPatientResponse } from './patient.mapper'

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryPatientsDto) {
    const { page, limit, search, sortField, sortOrder } = query
    const where = this.buildSearchFilter(search)

    const orderBy: Prisma.PatientOrderByWithRelationInput = {
      [sortField]: sortOrder,
    }

    const [total, patients] = await Promise.all([
      this.prisma.patient.count({ where }),
      this.prisma.patient.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
    ])

    return {
      data: patients.map(toPatientResponse),
      page,
      limit,
      total,
    }
  }

  async findOne(id: string) {
    const patient = await this.prisma.patient.findUnique({ where: { id } })
    if (!patient) {
      throw new NotFoundException('Patient not found')
    }
    return toPatientResponse(patient)
  }

  async create(dto: CreatePatientDto) {
    const patient = await this.prisma.patient.create({ data: dto })
    return toPatientResponse(patient)
  }

  async update(id: string, dto: UpdatePatientDto) {
    await this.ensureExists(id)
    const patient = await this.prisma.patient.update({
      where: { id },
      data: dto,
    })
    return toPatientResponse(patient)
  }

  async remove(id: string) {
    await this.ensureExists(id)
    await this.prisma.patient.delete({ where: { id } })
    return { ok: true as const }
  }

  private async ensureExists(id: string) {
    const patient = await this.prisma.patient.findUnique({ where: { id } })
    if (!patient) {
      throw new NotFoundException('Patient not found')
    }
  }

  private buildSearchFilter(search?: string): Prisma.PatientWhereInput {
    if (!search?.trim()) {
      return {}
    }

    const q = search.trim()
    return {
      OR: [
        { firstName: { contains: q, mode: 'insensitive' } },
        { lastName: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { phoneNumber: { contains: q } },
      ],
    }
  }
}

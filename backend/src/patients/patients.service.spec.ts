import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { PatientsService } from './patients.service'
import { PrismaService } from '../prisma/prisma.service'

const samplePatient = {
  id: 'p1',
  firstName: 'Emma',
  lastName: 'Andersen',
  email: 'emma.andersen@email.dk',
  phoneNumber: '+45 20 12 34 56',
  dob: '1985-03-14',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-02'),
}

describe('PatientsService', () => {
  let service: PatientsService
  const prisma = {
    patient: {
      count: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PatientsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile()

    service = module.get(PatientsService)
    jest.clearAllMocks()
  })

  it('returns paginated patients', async () => {
    prisma.patient.count.mockResolvedValue(1)
    prisma.patient.findMany.mockResolvedValue([samplePatient])

    const result = await service.findAll({
      page: 1,
      limit: 10,
      sortField: 'lastName',
      sortOrder: 'asc',
    })

    expect(result.total).toBe(1)
    expect(result.data[0].lastName).toBe('Andersen')
    expect(result.data[0].createdAt).toBe(samplePatient.createdAt.toISOString())
  })

  it('throws when patient not found', async () => {
    prisma.patient.findUnique.mockResolvedValue(null)

    await expect(service.findOne('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    )
  })

  it('creates a patient', async () => {
    prisma.patient.create.mockResolvedValue(samplePatient)

    const result = await service.create({
      firstName: 'Emma',
      lastName: 'Andersen',
      email: 'emma.andersen@email.dk',
      phoneNumber: '+45 20 12 34 56',
      dob: '1985-03-14',
    })

    expect(result.id).toBe('p1')
  })
})

import { Test, TestingModule } from '@nestjs/testing'
import { UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcrypt'
import { AuthService } from './auth.service'
import { PrismaService } from '../prisma/prisma.service'

describe('AuthService', () => {
  let service: AuthService
  const prisma = {
    user: {
      findUnique: jest.fn(),
    },
  }
  const jwtService = {
    sign: jest.fn().mockReturnValue('signed-token'),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile()

    service = module.get(AuthService)
    jest.clearAllMocks()
  })

  it('returns token and user on valid credentials', async () => {
    const hash = await bcrypt.hash('admin123', 10)
    prisma.user.findUnique.mockResolvedValue({
      id: '1',
      email: 'admin@aisel.co',
      password: hash,
      role: 'admin',
    })

    const result = await service.login({
      email: 'admin@aisel.co',
      password: 'admin123',
    })

    expect(result.token).toBe('signed-token')
    expect(result.user).toEqual({ email: 'admin@aisel.co', role: 'admin' })
    expect(jwtService.sign).toHaveBeenCalled()
  })

  it('throws on invalid password', async () => {
    const hash = await bcrypt.hash('admin123', 10)
    prisma.user.findUnique.mockResolvedValue({
      id: '1',
      email: 'admin@aisel.co',
      password: hash,
      role: 'admin',
    })

    await expect(
      service.login({ email: 'admin@aisel.co', password: 'wrong' }),
    ).rejects.toBeInstanceOf(UnauthorizedException)
  })

  it('throws when user not found', async () => {
    prisma.user.findUnique.mockResolvedValue(null)

    await expect(
      service.login({ email: 'missing@aisel.co', password: 'admin123' }),
    ).rejects.toBeInstanceOf(UnauthorizedException)
  })
})

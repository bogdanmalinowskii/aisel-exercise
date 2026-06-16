import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication, ValidationPipe } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../src/app.module'
import { PrismaService } from '../src/prisma/prisma.service'
import { LatencyInterceptor } from '../src/common/interceptors/latency.interceptor'

describe('App (e2e)', () => {
  let app: INestApplication

  const prismaMock = {
    user: {
      findUnique: jest.fn(),
    },
    patient: {
      count: jest.fn().mockResolvedValue(1),
      findMany: jest.fn().mockResolvedValue([
        {
          id: 'p1',
          firstName: 'Emma',
          lastName: 'Andersen',
          email: 'emma.andersen@email.dk',
          phoneNumber: '+45 20 12 34 56',
          dob: '1985-03-14',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
  }

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret'
    process.env.SIMULATED_FAIL_RATE = '0'

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .overrideInterceptor(LatencyInterceptor)
      .useValue({ intercept: (_ctx: unknown, next: { handle: () => unknown }) => next.handle() })
      .compile()

    app = moduleFixture.createNestApplication()
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    )
    await app.init()
  })

  afterAll(async () => {
    await app.close()
  })

  describe('POST /auth/login', () => {
    it('returns 401 for invalid credentials', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null)

      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'bad@aisel.co', password: 'wrong1' })
        .expect(401)
    })
  })

  describe('GET /patients', () => {
    it('returns 401 without token', async () => {
      await request(app.getHttpServer()).get('/patients').expect(401)
    })
  })
})

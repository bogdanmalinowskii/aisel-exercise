import { PrismaClient, Role } from '@prisma/client'
import * as bcrypt from 'bcrypt'

const prisma = new PrismaClient()

const now = new Date()
const iso = (daysAgo: number) =>
  new Date(now.getTime() - daysAgo * 86400000)

const patients = [
  { firstName: 'Emma', lastName: 'Andersen', email: 'emma.andersen@email.dk', phoneNumber: '+45 20 12 34 56', dob: '1985-03-14', createdAt: iso(30), updatedAt: iso(2) },
  { firstName: 'Lars', lastName: 'Nielsen', email: 'lars.nielsen@gmail.com', phoneNumber: '+45 61 23 45 67', dob: '1972-07-28', createdAt: iso(28), updatedAt: iso(5) },
  { firstName: 'Sophie', lastName: 'Christensen', email: 'sophie.c@outlook.com', phoneNumber: '+45 42 34 56 78', dob: '1990-11-02', createdAt: iso(25), updatedAt: iso(1) },
  { firstName: 'Mikkel', lastName: 'Hansen', email: 'mikkel.hansen@yahoo.dk', phoneNumber: '+45 53 45 67 89', dob: '1968-01-19', createdAt: iso(22), updatedAt: iso(8) },
  { firstName: 'Anna', lastName: 'Pedersen', email: 'anna.pedersen@hotmail.com', phoneNumber: '+45 31 56 78 90', dob: '1995-06-30', createdAt: iso(20), updatedAt: iso(3) },
  { firstName: 'Jonas', lastName: 'Møller', email: 'jonas.moller@me.com', phoneNumber: '+45 22 67 89 01', dob: '1988-09-12', createdAt: iso(18), updatedAt: iso(4) },
  { firstName: 'Astrid', lastName: 'Jensen', email: 'astrid.jensen@gmail.com', phoneNumber: '+45 40 78 90 12', dob: '2001-04-05', createdAt: iso(15), updatedAt: iso(0) },
  { firstName: 'Frederik', lastName: 'Larsen', email: 'f.larsen@company.dk', phoneNumber: '+45 29 89 01 23', dob: '1979-12-22', createdAt: iso(12), updatedAt: iso(6) },
  { firstName: 'Maja', lastName: 'Sørensen', email: 'maja.s@proton.me', phoneNumber: '+45 51 90 12 34', dob: '1993-08-17', createdAt: iso(10), updatedAt: iso(1) },
  { firstName: 'Christian', lastName: 'Thomsen', email: 'christian.thomsen@icloud.com', phoneNumber: '+45 60 01 23 45', dob: '1965-02-08', createdAt: iso(8), updatedAt: iso(2) },
  { firstName: 'Ida', lastName: 'Rasmussen', email: 'ida.rasmussen@email.dk', phoneNumber: '+45 72 12 34 56', dob: '1997-10-25', createdAt: iso(6), updatedAt: iso(0) },
  { firstName: 'Oliver', lastName: 'Eriksen', email: 'oliver.e@gmail.com', phoneNumber: '+45 81 23 45 67', dob: '1983-05-11', createdAt: iso(4), updatedAt: iso(1) },
  { firstName: 'Sofie', lastName: 'Johansen', email: 'sofie.johansen@hotmail.dk', phoneNumber: '+45 91 34 56 78', dob: '2003-01-29', createdAt: iso(3), updatedAt: iso(0) },
  { firstName: 'Magnus', lastName: 'Olsen', email: 'magnus.olsen@work.dk', phoneNumber: '+45 20 45 67 89', dob: '1975-07-03', createdAt: iso(2), updatedAt: iso(0) },
  { firstName: 'Katrine', lastName: 'Poulsen', email: 'katrine.p@outlook.dk', phoneNumber: '+45 61 56 78 90', dob: '1991-03-16', createdAt: iso(1), updatedAt: iso(0) },
]

async function main() {
  const adminPassword = await bcrypt.hash('admin123', 10)
  const userPassword = await bcrypt.hash('user123', 10)

  await prisma.user.upsert({
    where: { email: 'admin@aisel.co' },
    update: {},
    create: {
      email: 'admin@aisel.co',
      password: adminPassword,
      role: Role.admin,
    },
  })

  await prisma.user.upsert({
    where: { email: 'clinician@aisel.co' },
    update: {},
    create: {
      email: 'clinician@aisel.co',
      password: userPassword,
      role: Role.user,
    },
  })

  const existingCount = await prisma.patient.count()
  if (existingCount === 0) {
    await prisma.patient.createMany({ data: patients })
  }

  console.log('Seed completed')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

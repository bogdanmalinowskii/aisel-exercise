import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import { Role } from '@prisma/client'
import { PatientsService } from './patients.service'
import { CreatePatientDto } from './dto/create-patient.dto'
import { UpdatePatientDto } from './dto/update-patient.dto'
import { QueryPatientsDto } from './dto/query-patients.dto'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { Roles } from '../auth/decorators/roles.decorator'

@Controller('patients')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Get()
  @Roles(Role.admin, Role.user)
  findAll(@Query() query: QueryPatientsDto) {
    return this.patientsService.findAll(query)
  }

  @Get(':id')
  @Roles(Role.admin, Role.user)
  findOne(@Param('id') id: string) {
    return this.patientsService.findOne(id)
  }

  @Post()
  @Roles(Role.admin)
  create(@Body() dto: CreatePatientDto) {
    return this.patientsService.create(dto)
  }

  @Put(':id')
  @Roles(Role.admin)
  update(@Param('id') id: string, @Body() dto: UpdatePatientDto) {
    return this.patientsService.update(id, dto)
  }

  @Delete(':id')
  @Roles(Role.admin)
  @HttpCode(HttpStatus.OK)
  remove(@Param('id') id: string) {
    return this.patientsService.remove(id)
  }
}

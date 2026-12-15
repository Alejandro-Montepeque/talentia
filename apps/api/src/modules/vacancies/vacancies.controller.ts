import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import {
  createVacancySchema,
  updateVacancySchema,
  type CreateVacancyRequest,
  type UpdateVacancyRequest,
} from '@talentia/shared';
import { CurrentTenant } from '../../shared/tenant/current-tenant.decorator';
import { ZodValidationPipe } from '../../shared/validation/zod-validation.pipe';
import { VacanciesService } from './vacancies.service';

/** Plazas del tenant. Las maneja cualquier usuario autenticado (head hunter o admin RH). */
@Controller('vacancies')
export class VacanciesController {
  constructor(private readonly vacancies: VacanciesService) {}

  @Get()
  list(@CurrentTenant() tenantId: string) {
    return this.vacancies.list(tenantId);
  }

  @Get(':id')
  get(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.vacancies.get(tenantId, id);
  }

  @Post()
  create(
    @CurrentTenant() tenantId: string,
    @Body(new ZodValidationPipe(createVacancySchema)) dto: CreateVacancyRequest,
  ) {
    return this.vacancies.create(tenantId, dto);
  }

  @Patch(':id')
  update(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateVacancySchema)) dto: UpdateVacancyRequest,
  ) {
    return this.vacancies.update(tenantId, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.vacancies.remove(tenantId, id);
  }
}

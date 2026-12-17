import { Body, Controller, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { decideApplicationSchema, type DecideApplicationRequest } from '@talentia/shared';
import { CurrentTenant } from '../../shared/tenant/current-tenant.decorator';
import { ZodValidationPipe } from '../../shared/validation/zod-validation.pipe';
import { ApplicationsService } from './applications.service';

/** Postulaciones de una plaza, para el head hunter autenticado. Cuelgan de la plaza (vacancyId). */
@Controller('vacancies/:vacancyId/applications')
export class ApplicationsController {
  constructor(private readonly applications: ApplicationsService) {}

  @Get()
  list(@CurrentTenant() tenantId: string, @Param('vacancyId') vacancyId: string) {
    return this.applications.listForVacancy(tenantId, vacancyId);
  }

  /** Ranking por score explicable (hito 5). La IA ordena; el head hunter decide. */
  @Get('ranking')
  ranking(@CurrentTenant() tenantId: string, @Param('vacancyId') vacancyId: string) {
    return this.applications.getRanking(tenantId, vacancyId);
  }

  /** Re-encola el análisis de IA de una postulación (si el primero falló o se perdió). 202: corre async. */
  @Post(':id/reanalyze')
  @HttpCode(202)
  reanalyze(
    @CurrentTenant() tenantId: string,
    @Param('vacancyId') vacancyId: string,
    @Param('id') id: string,
  ) {
    return this.applications.requeueForScoring(tenantId, vacancyId, id);
  }

  /** Aprobar o descartar: la decisión es del head hunter, nunca automática. */
  @Patch(':id')
  @HttpCode(204)
  decide(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(decideApplicationSchema)) dto: DecideApplicationRequest,
  ) {
    return this.applications.decide(tenantId, id, dto.status);
  }
}

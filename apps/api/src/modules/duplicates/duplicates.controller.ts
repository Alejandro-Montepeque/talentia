import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { resolveDuplicateSchema, type ResolveDuplicateRequest } from '@talentia/shared';
import { CurrentTenant } from '../../shared/tenant/current-tenant.decorator';
import { ZodValidationPipe } from '../../shared/validation/zod-validation.pipe';
import { DuplicatesService } from './duplicates.service';

/** Posibles duplicados de una plaza (Capa 1 por reglas) y su comparador. La persona decide. */
@Controller('vacancies/:vacancyId/duplicates')
export class DuplicatesController {
  constructor(private readonly duplicates: DuplicatesService) {}

  /** Pares marcados como posible duplicado en la plaza (pendientes primero). */
  @Get()
  list(@CurrentTenant() tenantId: string, @Param('vacancyId') vacancyId: string) {
    return this.duplicates.listForVacancy(tenantId, vacancyId);
  }

  /** Comparador lado a lado de 2 CVs (`?left=…&right=…`). */
  @Get('compare')
  compare(
    @CurrentTenant() tenantId: string,
    @Param('vacancyId') vacancyId: string,
    @Query('left') left: string,
    @Query('right') right: string,
  ) {
    return this.duplicates.compare(tenantId, vacancyId, left, right);
  }

  /** La decisión del head hunter sobre la marca: misma persona o no (y, opcional, a quién descartar). */
  @Post(':flagId/resolve')
  @HttpCode(204)
  resolve(
    @CurrentTenant() tenantId: string,
    @Param('vacancyId') vacancyId: string,
    @Param('flagId') flagId: string,
    @Body(new ZodValidationPipe(resolveDuplicateSchema)) dto: ResolveDuplicateRequest,
  ) {
    return this.duplicates.resolve(tenantId, vacancyId, flagId, dto);
  }
}

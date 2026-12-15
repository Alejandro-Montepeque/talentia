import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import {
  Role,
  createProcessSchema,
  proposeStagesSchema,
  updateProcessSchema,
  type CreateProcessRequest,
  type ProposeStagesRequest,
  type UpdateProcessRequest,
} from '@talentia/shared';
import { Roles } from '../../shared/auth-guards/roles.decorator';
import { CurrentTenant } from '../../shared/tenant/current-tenant.decorator';
import { ZodValidationPipe } from '../../shared/validation/zod-validation.pipe';
import { ProcessesService } from './processes.service';

@Controller('processes')
export class ProcessesController {
  constructor(private readonly processes: ProcessesService) {}

  @Get()
  list(@CurrentTenant() tenantId: string) {
    return this.processes.list(tenantId);
  }

  @Get(':id')
  get(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.processes.get(tenantId, id);
  }

  /** Definir un proceso es tarea del Admin RH (ADR 0003). */
  @Roles(Role.ADMIN_RH)
  @Post()
  create(
    @CurrentTenant() tenantId: string,
    @Body(new ZodValidationPipe(createProcessSchema)) dto: CreateProcessRequest,
  ) {
    return this.processes.create(tenantId, dto);
  }

  /** La IA propone etapas; no persiste. El Admin RH edita y luego guarda. */
  @Roles(Role.ADMIN_RH)
  @Post('propose-stages')
  @HttpCode(200)
  proposeStages(@Body(new ZodValidationPipe(proposeStagesSchema)) dto: ProposeStagesRequest) {
    return this.processes.proposeStages(dto.description);
  }

  @Roles(Role.ADMIN_RH)
  @Patch(':id')
  update(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateProcessSchema)) dto: UpdateProcessRequest,
  ) {
    return this.processes.update(tenantId, id, dto);
  }

  @Roles(Role.ADMIN_RH)
  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.processes.remove(tenantId, id);
  }
}

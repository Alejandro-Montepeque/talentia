import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  CreateProcessRequest,
  ProcessSummary,
  ProposeStagesResponse,
  UpdateProcessRequest,
} from '@talentia/shared';
import { ProcessesRepository } from './processes.repository';
import { STAGE_PROPOSER, StageProposer } from './stage-proposer';

@Injectable()
export class ProcessesService {
  constructor(
    private readonly repo: ProcessesRepository,
    @Inject(STAGE_PROPOSER) private readonly proposer: StageProposer,
  ) {}

  async list(tenantId: string): Promise<ProcessSummary[]> {
    const rows = await this.repo.findByTenant(tenantId);
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      stageCount: r._count.stages,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));
  }

  async get(tenantId: string, id: string) {
    const proceso = await this.repo.findOne(tenantId, id);
    if (!proceso) {
      throw new NotFoundException('Proceso no encontrado');
    }
    return proceso;
  }

  create(tenantId: string, dto: CreateProcessRequest) {
    return this.repo.create(tenantId, dto);
  }

  async update(tenantId: string, id: string, dto: UpdateProcessRequest) {
    const existe = await this.repo.exists(tenantId, id);
    if (existe === 0) {
      throw new NotFoundException('Proceso no encontrado');
    }
    return this.repo.update(tenantId, id, dto);
  }

  async remove(tenantId: string, id: string) {
    const { count } = await this.repo.delete(tenantId, id);
    if (count === 0) {
      throw new NotFoundException('Proceso no encontrado');
    }
  }

  /**
   * "La IA propone, el humano decide": devuelve una propuesta de etapas desde la descripción.
   * No persiste nada; el head hunter la edita y luego llama a create/update.
   */
  async proposeStages(description: string): Promise<ProposeStagesResponse> {
    const stages = await this.proposer.propose(description);
    return { stages };
  }
}

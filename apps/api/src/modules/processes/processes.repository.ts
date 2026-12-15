import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ProcessStageInput } from '@talentia/shared';
import { PrismaService } from '../../shared/database/prisma.service';

/** Detalle del proceso: siempre con sus etapas ordenadas por posición. */
const withStages = {
  include: { stages: { orderBy: { position: 'asc' } } },
} satisfies Prisma.ProcessDefaultArgs;

@Injectable()
export class ProcessesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Listado del tenant con el conteo de etapas (sin traer cada etapa). */
  findByTenant(tenantId: string) {
    return this.prisma.process.findMany({
      where: { companyId: tenantId },
      select: {
        id: true,
        name: true,
        category: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { stages: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  /** findFirst scoped por companyId → nunca devuelve un proceso de otra empresa. */
  findOne(tenantId: string, id: string) {
    return this.prisma.process.findFirst({
      where: { id, companyId: tenantId },
      ...withStages,
    });
  }

  create(
    tenantId: string,
    data: { name: string; category: string; description: string; stages: ProcessStageInput[] },
  ) {
    return this.prisma.process.create({
      data: {
        companyId: tenantId,
        name: data.name,
        category: data.category,
        description: data.description,
        stages: { create: toStageRows(data.stages) },
      },
      ...withStages,
    });
  }

  /** ¿Existe este proceso en este tenant? (para autorizar update/delete antes de tocar). */
  exists(tenantId: string, id: string) {
    return this.prisma.process.count({ where: { id, companyId: tenantId } });
  }

  /**
   * Actualiza un proceso del tenant. Si llegan `stages`, reemplaza el flujo completo en una
   * transacción (borra las etapas viejas e inserta las nuevas con su nueva posición). El
   * borrado y la verificación de pertenencia van scoped por companyId.
   */
  update(
    tenantId: string,
    id: string,
    data: { name?: string; category?: string; description?: string; stages?: ProcessStageInput[] },
  ) {
    const { stages, ...fields } = data;
    return this.prisma.$transaction(async (tx) => {
      await tx.process.update({ where: { id }, data: fields });
      if (stages) {
        await tx.processStage.deleteMany({ where: { processId: id } });
        await tx.processStage.createMany({
          data: toStageRows(stages).map((s) => ({ ...s, processId: id })),
        });
      }
      return tx.process.findFirstOrThrow({ where: { id, companyId: tenantId }, ...withStages });
    });
  }

  /** deleteMany scoped por companyId → imposible borrar un proceso de otra empresa. */
  delete(tenantId: string, id: string) {
    return this.prisma.process.deleteMany({ where: { id, companyId: tenantId } });
  }
}

/** Asigna la posición (base 0) por el orden del arreglo recibido. */
function toStageRows(stages: ProcessStageInput[]) {
  return stages.map((s, i) => ({
    position: i,
    name: s.name,
    note: s.note ?? null,
  }));
}

import { Injectable } from '@nestjs/common';
import { DuplicateLayer, DuplicateResolution } from '@prisma/client';
import { PrismaService } from '../../shared/database/prisma.service';
import { RuleMatch } from './duplicate-rules';

@Injectable()
export class DuplicatesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Reemplaza las marcas por REGLAS de una postulación (idempotente: re-detectable). Borra solo la
   * capa RULES — la capa IA es del scoring — y recrea desde los matches. Conserva una marca ya
   * resuelta si el mismo par vuelve a salir: no se reabre lo que la persona ya decidió.
   */
  async replaceRuleFlags(
    companyId: string,
    applicationId: string,
    matches: RuleMatch[],
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const resolved = await tx.duplicateFlag.findMany({
        where: { applicationId, layer: DuplicateLayer.RULES, NOT: { resolution: null } },
        select: { matchedApplicationId: true },
      });
      const yaResueltos = new Set(resolved.map((r) => r.matchedApplicationId));

      await tx.duplicateFlag.deleteMany({
        where: { applicationId, layer: DuplicateLayer.RULES, resolution: null },
      });

      const nuevos = matches.filter((m) => !yaResueltos.has(m.matchedApplicationId));
      if (nuevos.length > 0) {
        await tx.duplicateFlag.createMany({
          data: nuevos.map((m) => ({
            companyId,
            applicationId,
            matchedApplicationId: m.matchedApplicationId,
            confidence: m.confidence,
            evidence: m.evidence,
            layer: DuplicateLayer.RULES,
          })),
          skipDuplicates: true,
        });
      }
    });
  }

  /** Marcas de duplicado de un conjunto de postulaciones del tenant (pendientes y resueltas). */
  findByApplicationIds(companyId: string, applicationIds: string[]) {
    return this.prisma.duplicateFlag.findMany({
      where: { companyId, applicationId: { in: applicationIds } },
      orderBy: [{ resolvedAt: 'asc' }, { confidence: 'desc' }, { createdAt: 'desc' }],
    });
  }

  /** Una marca por id, acotada al tenant (null si no es suya). */
  findFlag(companyId: string, flagId: string) {
    return this.prisma.duplicateFlag.findFirst({ where: { id: flagId, companyId } });
  }

  /** Marca la resolución del head hunter. updateMany scoped por companyId (aislamiento por tenant). */
  resolveFlag(companyId: string, flagId: string, resolution: DuplicateResolution) {
    return this.prisma.duplicateFlag.updateMany({
      where: { id: flagId, companyId },
      data: { resolution, resolvedAt: new Date() },
    });
  }
}

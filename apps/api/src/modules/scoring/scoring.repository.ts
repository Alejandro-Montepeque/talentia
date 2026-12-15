import { Injectable } from '@nestjs/common';
import { CriterionMet, DuplicateLayer, RubricKind } from '@prisma/client';
import { AnalyzeResponse } from '@talentia/ai-client';
import { PrismaService } from '../../shared/database/prisma.service';

/**
 * Persiste el resultado del análisis de IA (la IA NO escribe en esta base; devuelve JSON y el
 * backend lo guarda). Todo bajo `companyId` para mantener el aislamiento por tenant.
 */
@Injectable()
export class ScoringRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Guarda score + desglose + duplicados de una postulación. Idempotente: reemplaza lo previo. */
  async saveAnalysis(
    companyId: string,
    applicationId: string,
    analysis: AnalyzeResponse,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      // Re-análisis: borra lo anterior de esta postulación antes de volver a escribir.
      await tx.score.deleteMany({ where: { applicationId } });
      await tx.duplicateFlag.deleteMany({ where: { applicationId } });

      await tx.score.create({
        data: {
          companyId,
          applicationId,
          value: analysis.score,
          modelUsed: analysis.model_used,
          justification: analysis.justification,
          breakdown: {
            create: analysis.breakdown.map((b, i) => ({
              criterion: b.criterion,
              kind: b.kind === 'desired' ? RubricKind.DESIRED : RubricKind.REQUIRED,
              met: toMet(b.met),
              evidence: b.evidence ?? null,
              position: i,
            })),
          },
        },
      });

      if (analysis.duplicate_flags.length > 0) {
        await tx.duplicateFlag.createMany({
          data: analysis.duplicate_flags.map((d) => ({
            companyId,
            applicationId,
            matchedApplicationId: d.matched_application_id,
            confidence: d.confidence,
            evidence: d.evidence,
            layer: d.layer === 'ai' ? DuplicateLayer.AI : DuplicateLayer.RULES,
          })),
        });
      }
    });
  }
}

/** `cumple | parcial | no` (contrato de IA) → enum de Prisma. */
function toMet(met: AnalyzeResponse['breakdown'][number]['met']): CriterionMet {
  switch (met) {
    case 'cumple':
      return CriterionMet.CUMPLE;
    case 'parcial':
      return CriterionMet.PARCIAL;
    default:
      return CriterionMet.NO;
  }
}

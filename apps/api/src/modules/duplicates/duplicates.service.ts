import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ApplicationStatus, DuplicateResolution } from '@prisma/client';
import {
  DuplicateComparisonResponse,
  DuplicateLayer,
  DuplicatePair,
  DuplicatesResponse,
  ResolveDuplicateRequest,
} from '@talentia/shared';
import { ApplicationsService } from '../applications/applications.service';
import { VacanciesService } from '../vacancies/vacancies.service';
import { matchByRules } from './duplicate-rules';
import { DuplicatesRepository } from './duplicates.repository';

/**
 * Duplicados Capa 1 (reglas) + comparador de 2 CVs con decisión humana (hito 6). Detecta posibles
 * duplicados dentro del tenant con reglas deterministas, los deja como marcas (recomendación) y
 * permite al head hunter comparar y resolver. La regla marca; la persona decide — nunca se descarta
 * ni fusiona nada automáticamente. Habla con postulaciones y plazas por sus services (regla #3).
 */
@Injectable()
export class DuplicatesService {
  constructor(
    private readonly repo: DuplicatesRepository,
    private readonly applications: ApplicationsService,
    private readonly vacancies: VacanciesService,
  ) {}

  /**
   * Detecta duplicados de una postulación recién recibida contra las demás de su misma plaza y
   * guarda las marcas por reglas. Idempotente (re-detectable). Uso interno (por evento): confía en el
   * id. Un fallo aquí no afecta la postulación (la detección recomienda, no bloquea).
   */
  async detectForApplication(applicationId: string): Promise<void> {
    const target = await this.applications.getIdentity(applicationId);
    if (!target) return;

    const others = await this.applications.listIdentitiesForVacancy(
      target.companyId,
      target.vacancyId,
    );
    const matches = matchByRules(target, others);
    await this.repo.replaceRuleFlags(target.companyId, target.id, matches);
  }

  /** Posibles duplicados de una plaza del tenant, como pares (pendientes primero). */
  async listForVacancy(tenantId: string, vacancyId: string): Promise<DuplicatesResponse> {
    const vacancy = await this.vacancies.get(tenantId, vacancyId); // 404 si no es del tenant
    const identities = await this.applications.listIdentitiesForVacancy(tenantId, vacancyId);
    const appIds = identities.map((i) => i.id);

    const flags = appIds.length ? await this.repo.findByApplicationIds(tenantId, appIds) : [];

    const involved = Array.from(
      new Set(flags.flatMap((f) => [f.applicationId, f.matchedApplicationId])),
    );
    const briefs = await this.applications.getBriefsByIds(tenantId, vacancyId, involved);
    const byId = new Map(briefs.map((b) => [b.id, b]));

    const pairs: DuplicatePair[] = [];
    for (const f of flags) {
      const application = byId.get(f.applicationId);
      const matched = byId.get(f.matchedApplicationId);
      if (!application || !matched) continue; // la contraparte pudo borrarse
      pairs.push({
        flagId: f.id,
        confidence: f.confidence,
        evidence: f.evidence,
        layer: f.layer as DuplicateLayer,
        resolution: f.resolution,
        createdAt: f.createdAt.toISOString(),
        application,
        matched,
      });
    }

    // Pendientes primero; dentro de cada grupo, mayor confianza arriba.
    pairs.sort((a, b) => {
      const ap = a.resolution == null ? 0 : 1;
      const bp = b.resolution == null ? 0 : 1;
      if (ap !== bp) return ap - bp;
      return b.confidence - a.confidence;
    });

    return { vacancyId: vacancy.id, vacancyTitle: vacancy.title, pairs };
  }

  /** Comparación lado a lado de 2 CVs de una plaza del tenant. La decisión es del head hunter. */
  async compare(
    tenantId: string,
    vacancyId: string,
    leftId: string,
    rightId: string,
  ): Promise<DuplicateComparisonResponse> {
    if (!leftId || !rightId || leftId === rightId) {
      throw new BadRequestException('Indica dos postulaciones distintas para comparar');
    }
    const cands = await this.applications.getComparisonByIds(tenantId, vacancyId, [leftId, rightId]);
    const left = cands.find((c) => c.id === leftId);
    const right = cands.find((c) => c.id === rightId);
    if (!left || !right) {
      throw new NotFoundException('Postulación no encontrada');
    }
    return { left, right };
  }

  /**
   * El head hunter resuelve una marca: CONFIRMED (misma persona) o DISMISSED (son distintas).
   * Opcionalmente descarta UNA de las dos postulaciones — cuál, lo elige la persona, nunca la regla.
   */
  async resolve(
    tenantId: string,
    vacancyId: string,
    flagId: string,
    dto: ResolveDuplicateRequest,
  ): Promise<void> {
    await this.vacancies.get(tenantId, vacancyId); // 404 si la plaza no es del tenant

    const flag = await this.repo.findFlag(tenantId, flagId);
    if (!flag) {
      throw new NotFoundException('Marca de duplicado no encontrada');
    }
    // La marca debe pertenecer a esta plaza (su postulación cuelga de ella).
    const owner = await this.applications.getIdentity(flag.applicationId);
    if (!owner || owner.vacancyId !== vacancyId) {
      throw new NotFoundException('Marca de duplicado no encontrada');
    }

    if (dto.rejectApplicationId) {
      if (dto.resolution !== DuplicateResolution.CONFIRMED) {
        throw new BadRequestException('Solo se descarta una postulación al confirmar el duplicado');
      }
      if (
        dto.rejectApplicationId !== flag.applicationId &&
        dto.rejectApplicationId !== flag.matchedApplicationId
      ) {
        throw new BadRequestException('La postulación a descartar no es parte de este duplicado');
      }
      await this.applications.decide(tenantId, dto.rejectApplicationId, ApplicationStatus.REJECTED);
    }

    const { count } = await this.repo.resolveFlag(
      tenantId,
      flagId,
      dto.resolution as DuplicateResolution,
    );
    if (count === 0) {
      throw new NotFoundException('Marca de duplicado no encontrada');
    }
  }
}

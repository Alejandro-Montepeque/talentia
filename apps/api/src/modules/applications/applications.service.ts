import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ApplicationStatus } from '@prisma/client';
import {
  ApplicationReceiptResponse,
  ApplicationSummary,
  CreateApplicationRequest,
  RankingCandidate,
  RankingResponse,
} from '@talentia/shared';
import { CV_STORAGE, CvStorage, UploadedCv } from '../../shared/storage/cv-storage';
import { VacanciesService } from '../vacancies/vacancies.service';
import { ApplicationsRepository } from './applications.repository';
import { APPLICATION_RECEIVED, ApplicationReceivedEvent } from './application-events';

/** Tope de tamaño del CV (coincide con lo que anuncia la página pública: 10 MB). */
const MAX_CV_BYTES = 10 * 1024 * 1024;

/** Datos que el módulo de scoring necesita de una postulación (lee por aquí, no por la tabla). */
export interface ApplicationForScoring {
  id: string;
  companyId: string;
  vacancyId: string;
  cvStoragePath: string;
  candidate: {
    fullName: string;
    email: string;
    phone: string | null;
    salaryExpectation: number | null;
  };
}

@Injectable()
export class ApplicationsService {
  constructor(
    private readonly repo: ApplicationsRepository,
    private readonly vacancies: VacanciesService,
    @Inject(CV_STORAGE) private readonly storage: CvStorage,
    private readonly events: EventEmitter2,
  ) {}

  /**
   * Recibe una postulación por el link público. Resuelve la plaza por su slug (debe estar OPEN),
   * guarda el PDF en storage y persiste la postulación. El tenant se hereda de la plaza.
   */
  async apply(
    slug: string,
    dto: CreateApplicationRequest,
    file: UploadedCv | undefined,
  ): Promise<ApplicationReceiptResponse> {
    if (!file) {
      throw new BadRequestException('Adjunta tu CV en PDF');
    }
    if (file.mimetype !== 'application/pdf') {
      throw new BadRequestException('El CV debe ser un archivo PDF');
    }
    if (file.size > MAX_CV_BYTES) {
      throw new BadRequestException('El CV supera el tamaño máximo (10 MB)');
    }

    const vacancy = await this.vacancies.resolveOpenBySlug(slug);
    const stored = await this.storage.save(vacancy.companyId, file);

    const created = await this.repo.create({
      companyId: vacancy.companyId,
      vacancyId: vacancy.id,
      fullName: dto.fullName,
      email: dto.email,
      phone: dto.phone ?? null,
      salaryExpectation: dto.salaryExpectation ?? null,
      cvFileName: stored.fileName,
      cvStoragePath: stored.path,
    });

    // Dispara el análisis de IA SIN bloquear al candidato (la IA recomienda, no decide ni bloquea).
    // El scoring escucha este evento; un fallo suyo no afecta el acuse de la postulación.
    this.events.emit(APPLICATION_RECEIVED, { applicationId: created.id } as ApplicationReceivedEvent);

    return { id: created.id, status: created.status };
  }

  /** Datos de una postulación para el scoring (uso del módulo scoring, regla #3). 404 si no existe. */
  async getForScoring(id: string): Promise<ApplicationForScoring> {
    const a = await this.repo.findById(id);
    if (!a) {
      throw new NotFoundException('Postulación no encontrada');
    }
    return {
      id: a.id,
      companyId: a.companyId,
      vacancyId: a.vacancyId,
      cvStoragePath: a.cvStoragePath,
      candidate: {
        fullName: a.fullName,
        email: a.email,
        phone: a.phone,
        salaryExpectation: a.salaryExpectation == null ? null : a.salaryExpectation.toNumber(),
      },
    };
  }

  /** Postulaciones de una plaza del tenant. Verifica que la plaza sea del tenant (si no, 404). */
  async listForVacancy(tenantId: string, vacancyId: string): Promise<ApplicationSummary[]> {
    await this.vacancies.get(tenantId, vacancyId); // lanza NotFound si no es del tenant
    const rows = await this.repo.findByVacancy(tenantId, vacancyId);
    return rows.map((r) => ({
      id: r.id,
      fullName: r.fullName,
      email: r.email,
      phone: r.phone,
      salaryExpectation: r.salaryExpectation == null ? null : r.salaryExpectation.toNumber(),
      cvFileName: r.cvFileName,
      status: r.status,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  /**
   * Ranking de una plaza: candidatos con su score de IA, desglose y conteo de duplicados, ordenados
   * por score (los aún sin puntuar van al final). La IA ordena y explica; la persona decide.
   */
  async getRanking(tenantId: string, vacancyId: string): Promise<RankingResponse> {
    const vacancy = await this.vacancies.get(tenantId, vacancyId); // 404 si no es del tenant
    const weightByLabel = new Map(vacancy.criteria.map((c) => [c.label, c.weight]));
    const rows = await this.repo.findRankingByVacancy(tenantId, vacancyId);

    const candidates: RankingCandidate[] = rows.map((r) => ({
      id: r.id,
      fullName: r.fullName,
      email: r.email,
      phone: r.phone,
      salaryExpectation: r.salaryExpectation == null ? null : r.salaryExpectation.toNumber(),
      cvFileName: r.cvFileName,
      status: r.status,
      score: r.score ? r.score.value : null,
      justification: r.score ? r.score.justification : null,
      breakdown: r.score
        ? r.score.breakdown.map((b) => ({
            criterion: b.criterion,
            kind: b.kind,
            met: b.met,
            weight: weightByLabel.get(b.criterion) ?? 0,
            evidence: b.evidence,
          }))
        : [],
      duplicateCount: r._count.duplicateFlags,
      createdAt: r.createdAt.toISOString(),
    }));

    // La IA ordena: score desc; los que aún no tienen score van al final.
    candidates.sort((a, b) => {
      if (a.score == null && b.score == null) return 0;
      if (a.score == null) return 1;
      if (b.score == null) return -1;
      return b.score - a.score;
    });

    return { vacancyId: vacancy.id, vacancyTitle: vacancy.title, candidates };
  }

  /** Aprobar o descartar: la decisión es del head hunter (ADR / principio rector). */
  async decide(tenantId: string, id: string, status: ApplicationStatus): Promise<void> {
    const { count } = await this.repo.updateStatus(tenantId, id, status);
    if (count === 0) {
      throw new NotFoundException('Postulación no encontrada');
    }
  }
}

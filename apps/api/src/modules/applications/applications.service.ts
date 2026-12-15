import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ApplicationStatus } from '@prisma/client';
import {
  ApplicationReceiptResponse,
  ApplicationSummary,
  CreateApplicationRequest,
} from '@talentia/shared';
import { CV_STORAGE, CvStorage, UploadedCv } from '../../shared/storage/cv-storage';
import { VacanciesService } from '../vacancies/vacancies.service';
import { ApplicationsRepository } from './applications.repository';

/** Tope de tamaño del CV (coincide con lo que anuncia la página pública: 10 MB). */
const MAX_CV_BYTES = 10 * 1024 * 1024;

@Injectable()
export class ApplicationsService {
  constructor(
    private readonly repo: ApplicationsRepository,
    private readonly vacancies: VacanciesService,
    @Inject(CV_STORAGE) private readonly storage: CvStorage,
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
    return { id: created.id, status: created.status };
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

  /** Aprobar o descartar: la decisión es del head hunter (ADR / principio rector). */
  async decide(tenantId: string, id: string, status: ApplicationStatus): Promise<void> {
    const { count } = await this.repo.updateStatus(tenantId, id, status);
    if (count === 0) {
      throw new NotFoundException('Postulación no encontrada');
    }
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import {
  CreateVacancyRequest,
  PublicVacancyResponse,
  UpdateVacancyRequest,
  VacancyResponse,
  VacancySummary,
} from '@talentia/shared';
import { VacanciesRepository, VacancyDetail } from './vacancies.repository';
import { slugifyTitle } from './slug';

/** Vacante abierta resuelta desde su slug (lo que necesita el módulo de postulaciones). */
export interface OpenVacancyRef {
  id: string;
  companyId: string;
}

@Injectable()
export class VacanciesService {
  constructor(private readonly repo: VacanciesRepository) {}

  async list(tenantId: string): Promise<VacancySummary[]> {
    const rows = await this.repo.findByTenant(tenantId);
    return rows.map((r) => ({
      id: r.id,
      processId: r.processId,
      processName: r.process.name,
      title: r.title,
      location: r.location,
      employmentMode: r.employmentMode,
      status: r.status,
      publicSlug: r.publicSlug,
      applicationCount: r._count.applications,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));
  }

  async get(tenantId: string, id: string): Promise<VacancyResponse> {
    const vacancy = await this.repo.findOne(tenantId, id);
    if (!vacancy) {
      throw new NotFoundException('Plaza no encontrada');
    }
    return toResponse(vacancy);
  }

  async create(tenantId: string, dto: CreateVacancyRequest): Promise<VacancyResponse> {
    const row = await this.repo.create(tenantId, slugifyTitle(dto.title), {
      processId: dto.processId,
      title: dto.title,
      location: dto.location ?? null,
      employmentMode: dto.employmentMode ?? null,
      salaryMin: dto.salaryMin ?? null,
      salaryMax: dto.salaryMax ?? null,
      openings: dto.openings,
      description: dto.description,
      status: dto.status,
      criteria: dto.criteria,
    });
    return toResponse(row);
  }

  async update(tenantId: string, id: string, dto: UpdateVacancyRequest): Promise<VacancyResponse> {
    const existe = await this.repo.exists(tenantId, id);
    if (existe === 0) {
      throw new NotFoundException('Plaza no encontrada');
    }
    const row = await this.repo.update(tenantId, id, {
      title: dto.title,
      location: dto.location,
      employmentMode: dto.employmentMode,
      salaryMin: dto.salaryMin,
      salaryMax: dto.salaryMax,
      openings: dto.openings,
      description: dto.description,
      status: dto.status,
      criteria: dto.criteria,
    });
    return toResponse(row);
  }

  async remove(tenantId: string, id: string): Promise<void> {
    const { count } = await this.repo.delete(tenantId, id);
    if (count === 0) {
      throw new NotFoundException('Plaza no encontrada');
    }
  }

  /** Vista pública (link del candidato). Solo plazas OPEN; si no, 404. */
  async getPublic(slug: string): Promise<PublicVacancyResponse> {
    const v = await this.repo.findPublicBySlug(slug);
    if (!v) {
      throw new NotFoundException('Esta plaza no está disponible');
    }
    return {
      companyName: v.company.name,
      processName: v.process.name,
      title: v.title,
      location: v.location,
      employmentMode: v.employmentMode,
      salaryMin: decToNum(v.salaryMin),
      salaryMax: decToNum(v.salaryMax),
      openings: v.openings,
      description: v.description,
      publicSlug: v.publicSlug,
    };
  }

  /** Resuelve una plaza OPEN por su slug para recibir una postulación (uso del módulo applications). */
  async resolveOpenBySlug(slug: string): Promise<OpenVacancyRef> {
    const v = await this.repo.findPublicBySlug(slug);
    if (!v) {
      throw new NotFoundException('Esta plaza no está disponible');
    }
    return { id: v.id, companyId: v.companyId };
  }
}

function toResponse(v: VacancyDetail): VacancyResponse {
  return {
    id: v.id,
    companyId: v.companyId,
    processId: v.processId,
    processName: v.process.name,
    title: v.title,
    location: v.location,
    employmentMode: v.employmentMode,
    salaryMin: decToNum(v.salaryMin),
    salaryMax: decToNum(v.salaryMax),
    openings: v.openings,
    description: v.description,
    status: v.status,
    publicSlug: v.publicSlug,
    criteria: v.criteria.map((c) => ({
      id: c.id,
      kind: c.kind,
      label: c.label,
      weight: c.weight,
      position: c.position,
    })),
    applicationCount: v._count.applications,
    createdAt: v.createdAt.toISOString(),
    updatedAt: v.updatedAt.toISOString(),
  };
}

/** Prisma Decimal → number (o null). El JSON de salida usa números, no Decimal. */
function decToNum(d: { toNumber(): number } | null): number | null {
  return d == null ? null : d.toNumber();
}

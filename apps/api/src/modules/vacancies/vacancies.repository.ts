import { Injectable } from '@nestjs/common';
import { Prisma, VacancyStatus } from '@prisma/client';
import { RubricCriterionInput } from '@talentia/shared';
import { PrismaService } from '../../shared/database/prisma.service';

/** Detalle de la plaza: rúbrica ordenada + nombre del proceso + conteo de postulaciones. */
const withDetail = {
  include: {
    criteria: { orderBy: { position: 'asc' } },
    process: { select: { name: true } },
    _count: { select: { applications: true } },
  },
} satisfies Prisma.VacancyDefaultArgs;

export type VacancyDetail = Prisma.VacancyGetPayload<typeof withDetail>;

export interface VacancyWriteData {
  processId: string;
  title: string;
  location?: string | null;
  employmentMode?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  openings: number;
  description: string;
  status: VacancyStatus;
  criteria: RubricCriterionInput[];
}

@Injectable()
export class VacanciesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Listado del tenant con nombre del proceso y conteo de postulaciones. */
  findByTenant(tenantId: string) {
    return this.prisma.vacancy.findMany({
      where: { companyId: tenantId },
      select: {
        id: true,
        processId: true,
        title: true,
        location: true,
        employmentMode: true,
        status: true,
        publicSlug: true,
        createdAt: true,
        updatedAt: true,
        process: { select: { name: true } },
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** findFirst scoped por companyId → nunca devuelve una plaza de otra empresa. */
  findOne(tenantId: string, id: string): Promise<VacancyDetail | null> {
    return this.prisma.vacancy.findFirst({ where: { id, companyId: tenantId }, ...withDetail });
  }

  /** Plaza visible por el link público (solo OPEN). Sin scope de tenant: la llave es el slug. */
  findPublicBySlug(slug: string) {
    return this.prisma.vacancy.findFirst({
      where: { publicSlug: slug, status: VacancyStatus.OPEN },
      select: {
        id: true,
        companyId: true,
        title: true,
        location: true,
        employmentMode: true,
        salaryMin: true,
        salaryMax: true,
        openings: true,
        description: true,
        publicSlug: true,
        company: { select: { name: true } },
        process: { select: { name: true } },
      },
    });
  }

  create(tenantId: string, slug: string, data: VacancyWriteData): Promise<VacancyDetail> {
    const { criteria, ...fields } = data;
    return this.prisma.vacancy.create({
      data: {
        companyId: tenantId,
        publicSlug: slug,
        ...fields,
        criteria: { create: toCriterionRows(criteria) },
      },
      ...withDetail,
    });
  }

  /** ¿Existe esta plaza en este tenant? (autoriza update/delete antes de tocar). */
  exists(tenantId: string, id: string) {
    return this.prisma.vacancy.count({ where: { id, companyId: tenantId } });
  }

  /**
   * Actualiza una plaza del tenant. Si llegan `criteria`, reemplaza la rúbrica completa en una
   * transacción. La verificación de pertenencia va scoped por companyId.
   */
  update(
    tenantId: string,
    id: string,
    data: Partial<Omit<VacancyWriteData, 'processId'>>,
  ): Promise<VacancyDetail> {
    const { criteria, ...fields } = data;
    return this.prisma.$transaction(async (tx) => {
      await tx.vacancy.update({ where: { id }, data: fields });
      if (criteria) {
        await tx.rubricCriterion.deleteMany({ where: { vacancyId: id } });
        await tx.rubricCriterion.createMany({
          data: toCriterionRows(criteria).map((c) => ({ ...c, vacancyId: id })),
        });
      }
      return tx.vacancy.findFirstOrThrow({ where: { id, companyId: tenantId }, ...withDetail });
    });
  }

  /** deleteMany scoped por companyId → imposible borrar una plaza de otra empresa. */
  delete(tenantId: string, id: string) {
    return this.prisma.vacancy.deleteMany({ where: { id, companyId: tenantId } });
  }
}

/** Asigna la posición (base 0) por el orden del arreglo recibido. */
function toCriterionRows(criteria: RubricCriterionInput[]) {
  return criteria.map((c, i) => ({
    position: i,
    kind: c.kind,
    label: c.label,
    weight: c.weight,
  }));
}

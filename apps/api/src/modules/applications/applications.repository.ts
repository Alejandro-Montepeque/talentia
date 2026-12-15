import { Injectable } from '@nestjs/common';
import { ApplicationStatus } from '@prisma/client';
import { PrismaService } from '../../shared/database/prisma.service';

export interface ApplicationWriteData {
  companyId: string;
  vacancyId: string;
  fullName: string;
  email: string;
  phone?: string | null;
  salaryExpectation?: number | null;
  cvFileName: string;
  cvStoragePath: string;
}

@Injectable()
export class ApplicationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: ApplicationWriteData) {
    return this.prisma.application.create({ data });
  }

  /** Una postulación por id (sin filtrar por tenant: uso interno del scoring, que ya trae el id). */
  findById(id: string) {
    return this.prisma.application.findUnique({ where: { id } });
  }

  /** Postulaciones de una plaza, acotadas al tenant (doble barandal además del vacancyId). */
  findByVacancy(tenantId: string, vacancyId: string) {
    return this.prisma.application.findMany({
      where: { vacancyId, companyId: tenantId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** Postulaciones de una plaza CON su score (desglose) y conteo de duplicados, para el ranking. */
  findRankingByVacancy(tenantId: string, vacancyId: string) {
    return this.prisma.application.findMany({
      where: { vacancyId, companyId: tenantId },
      include: {
        score: { include: { breakdown: { orderBy: { position: 'asc' } } } },
        _count: { select: { duplicateFlags: true } },
      },
    });
  }

  /** updateMany scoped por companyId → imposible decidir sobre una postulación de otra empresa. */
  updateStatus(tenantId: string, id: string, status: ApplicationStatus) {
    return this.prisma.application.updateMany({
      where: { id, companyId: tenantId },
      data: { status },
    });
  }
}

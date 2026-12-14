import { Injectable } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../../shared/database/prisma.service';

/**
 * Persistencia de autenticación. El registro de empresa es un concern atómico de auth
 * (bootstrap del tenant: crea company + primer Admin RH en una transacción), por eso
 * vive aquí y no en companies/users. La gestión cotidiana de usuarios/empresas la hacen
 * sus propios módulos.
 */
@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  findUserByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  getDefaultPlan() {
    return this.prisma.plan.findFirst({ orderBy: { priceMonthly: 'asc' } });
  }

  createCompanyWithAdmin(params: {
    companyName: string;
    adminName: string;
    email: string;
    passwordHash: string;
    planId: string;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const company = await tx.company.create({
        data: { name: params.companyName, planId: params.planId },
      });
      const user = await tx.user.create({
        data: {
          companyId: company.id,
          name: params.adminName,
          email: params.email,
          passwordHash: params.passwordHash,
          role: Role.ADMIN_RH,
        },
      });
      return { company, user };
    });
  }
}

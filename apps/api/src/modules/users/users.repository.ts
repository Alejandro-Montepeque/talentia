import { Injectable } from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';
import { PrismaService } from '../../shared/database/prisma.service';

/** Proyección pública: nunca expone passwordHash. */
const publicUser = {
  id: true,
  companyId: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByTenant(tenantId: string) {
    return this.prisma.user.findMany({
      where: { companyId: tenantId },
      select: publicUser,
      orderBy: { createdAt: 'asc' },
    });
  }

  findOne(tenantId: string, id: string) {
    return this.prisma.user.findFirst({
      where: { id, companyId: tenantId },
      select: publicUser,
    });
  }

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  create(data: {
    companyId: string;
    email: string;
    name: string;
    passwordHash: string;
    role: Role;
  }) {
    return this.prisma.user.create({ data, select: publicUser });
  }

  /** updateMany con companyId → imposible actualizar un usuario de otra empresa. */
  update(tenantId: string, id: string, data: { role?: Role; isActive?: boolean }) {
    return this.prisma.user.updateMany({
      where: { id, companyId: tenantId },
      data,
    });
  }
}

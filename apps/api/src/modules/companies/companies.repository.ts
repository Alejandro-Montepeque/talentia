import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';

@Injectable()
export class CompaniesRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string) {
    return this.prisma.company.findUnique({ where: { id } });
  }

  update(id: string, data: { name?: string }) {
    return this.prisma.company.update({ where: { id }, data });
  }
}

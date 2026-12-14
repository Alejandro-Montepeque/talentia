import { Injectable, NotFoundException } from '@nestjs/common';
import { CompaniesRepository } from './companies.repository';
import { UpdateCompanyDto } from './dto/update-company.dto';

@Injectable()
export class CompaniesService {
  constructor(private readonly repo: CompaniesRepository) {}

  async getById(tenantId: string) {
    const company = await this.repo.findById(tenantId);
    if (!company) {
      throw new NotFoundException('Empresa no encontrada');
    }
    return company;
  }

  async update(tenantId: string, dto: UpdateCompanyDto) {
    await this.getById(tenantId);
    return this.repo.update(tenantId, dto);
  }
}

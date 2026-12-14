import { Body, Controller, Get, Patch } from '@nestjs/common';
import { Role } from '@talentia/shared';
import { Roles } from '../../shared/auth-guards/roles.decorator';
import { CurrentTenant } from '../../shared/tenant/current-tenant.decorator';
import { CompaniesService } from './companies.service';
import { UpdateCompanyDto } from './dto/update-company.dto';

@Controller('companies')
export class CompaniesController {
  constructor(private readonly companies: CompaniesService) {}

  @Get('me')
  me(@CurrentTenant() tenantId: string) {
    return this.companies.getById(tenantId);
  }

  @Roles(Role.ADMIN_RH)
  @Patch('me')
  update(@CurrentTenant() tenantId: string, @Body() dto: UpdateCompanyDto) {
    return this.companies.update(tenantId, dto);
  }
}

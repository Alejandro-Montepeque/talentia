import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { Role } from '@talentia/shared';
import { Roles } from '../../shared/auth-guards/roles.decorator';
import { CurrentTenant } from '../../shared/tenant/current-tenant.decorator';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Roles(Role.ADMIN_RH)
  @Get()
  list(@CurrentTenant() tenantId: string) {
    return this.users.list(tenantId);
  }

  @Roles(Role.ADMIN_RH)
  @Post()
  create(@CurrentTenant() tenantId: string, @Body() dto: CreateUserDto) {
    return this.users.create(tenantId, dto);
  }

  @Roles(Role.ADMIN_RH)
  @Patch(':id')
  update(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.users.update(tenantId, id, dto);
  }
}

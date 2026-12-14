import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsersRepository } from './users.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class UsersService {
  constructor(private readonly repo: UsersRepository) {}

  list(tenantId: string) {
    return this.repo.findByTenant(tenantId);
  }

  async create(tenantId: string, dto: CreateUserDto) {
    const existing = await this.repo.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Ese correo ya está registrado');
    }
    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    return this.repo.create({
      companyId: tenantId,
      email: dto.email,
      name: dto.name,
      passwordHash,
      role: dto.role,
    });
  }

  async update(tenantId: string, id: string, dto: UpdateUserDto) {
    const { count } = await this.repo.update(tenantId, id, dto);
    if (count === 0) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return this.repo.findOne(tenantId, id);
  }
}

import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthResponse, JwtPayload, Role } from '@talentia/shared';
import { AuthRepository } from './auth.repository';
import { RegisterCompanyDto } from './dto/register-company.dto';
import { LoginDto } from './dto/login.dto';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class AuthService {
  constructor(
    private readonly repo: AuthRepository,
    private readonly jwt: JwtService,
  ) {}

  async registerCompany(dto: RegisterCompanyDto): Promise<AuthResponse> {
    const existing = await this.repo.findUserByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Ese correo ya está registrado');
    }
    const plan = await this.repo.getDefaultPlan();
    if (!plan) {
      throw new InternalServerErrorException('No hay un plan configurado (corre el seed)');
    }
    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const { company, user } = await this.repo.createCompanyWithAdmin({
      companyName: dto.companyName,
      adminName: dto.adminName,
      email: dto.email,
      passwordHash,
      planId: plan.id,
    });
    return this.buildAuthResponse({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      companyId: company.id,
    });
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.repo.findUserByEmail(dto.email);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    return this.buildAuthResponse({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      companyId: user.companyId,
    });
  }

  private buildAuthResponse(u: {
    id: string;
    email: string;
    name: string;
    role: Role;
    companyId: string;
  }): AuthResponse {
    const payload: JwtPayload = {
      sub: u.id,
      tenantId: u.companyId,
      role: u.role,
      email: u.email,
    };
    return {
      accessToken: this.jwt.sign(payload),
      user: {
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        companyId: u.companyId,
      },
    };
  }
}

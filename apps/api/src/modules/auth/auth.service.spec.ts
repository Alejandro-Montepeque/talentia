import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Role } from '@talentia/shared';
import { AuthService } from './auth.service';
import { AuthRepository } from './auth.repository';

describe('AuthService', () => {
  let service: AuthService;
  let repo: jest.Mocked<Pick<AuthRepository, 'findUserByEmail' | 'getDefaultPlan' | 'createCompanyWithAdmin'>>;
  const jwt = { sign: jest.fn().mockReturnValue('token-firmado') };

  beforeEach(() => {
    repo = {
      findUserByEmail: jest.fn(),
      getDefaultPlan: jest.fn(),
      createCompanyWithAdmin: jest.fn(),
    };
    service = new AuthService(repo as unknown as AuthRepository, jwt as never);
  });

  describe('registerCompany', () => {
    it('crea empresa + admin y devuelve token', async () => {
      repo.findUserByEmail.mockResolvedValue(null);
      repo.getDefaultPlan.mockResolvedValue({ id: 'plan-mvp' } as never);
      repo.createCompanyWithAdmin.mockResolvedValue({
        company: { id: 'c1' },
        user: { id: 'u1', email: 'a@b.com', name: 'Admin', role: Role.ADMIN_RH },
      } as never);

      const res = await service.registerCompany({
        companyName: 'Acme',
        adminName: 'Admin',
        email: 'a@b.com',
        password: 'password123',
      });

      expect(res.accessToken).toBe('token-firmado');
      expect(res.user.companyId).toBe('c1');
      expect(res.user.role).toBe(Role.ADMIN_RH);
    });

    it('rechaza correo ya registrado', async () => {
      repo.findUserByEmail.mockResolvedValue({ id: 'u1' } as never);
      await expect(
        service.registerCompany({
          companyName: 'Acme',
          adminName: 'Admin',
          email: 'a@b.com',
          password: 'password123',
        }),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('login', () => {
    it('rechaza credenciales inválidas', async () => {
      repo.findUserByEmail.mockResolvedValue(null);
      await expect(
        service.login({ email: 'x@y.com', password: 'password123' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('devuelve token con password correcto', async () => {
      const passwordHash = await bcrypt.hash('password123', 4);
      repo.findUserByEmail.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'Admin',
        role: Role.ADMIN_RH,
        companyId: 'c1',
        passwordHash,
        isActive: true,
      } as never);

      const res = await service.login({ email: 'a@b.com', password: 'password123' });
      expect(res.accessToken).toBe('token-firmado');
      expect(res.user.id).toBe('u1');
    });
  });
});

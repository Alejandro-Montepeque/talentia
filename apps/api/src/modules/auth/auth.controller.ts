import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import {
  AuthResponse,
  loginSchema,
  registerCompanySchema,
  type LoginRequest,
  type RegisterCompanyRequest,
} from '@talentia/shared';
import { Public } from '../../shared/auth-guards/public.decorator';
import { CurrentUser } from '../../shared/tenant/current-user.decorator';
import { RequestUser } from '../../shared/tenant/tenant.types';
import { ZodValidationPipe } from '../../shared/validation/zod-validation.pipe';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('register-company')
  register(
    @Body(new ZodValidationPipe(registerCompanySchema)) dto: RegisterCompanyRequest,
  ): Promise<AuthResponse> {
    return this.auth.registerCompany(dto);
  }

  @Public()
  @HttpCode(200)
  @Post('login')
  login(@Body(new ZodValidationPipe(loginSchema)) dto: LoginRequest): Promise<AuthResponse> {
    return this.auth.login(dto);
  }

  @Get('me')
  me(@CurrentUser() user: RequestUser): RequestUser {
    return user;
  }
}

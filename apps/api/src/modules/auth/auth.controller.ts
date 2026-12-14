import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { AuthResponse } from '@talentia/shared';
import { Public } from '../../shared/auth-guards/public.decorator';
import { CurrentUser } from '../../shared/tenant/current-user.decorator';
import { RequestUser } from '../../shared/tenant/tenant.types';
import { AuthService } from './auth.service';
import { RegisterCompanyDto } from './dto/register-company.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('register-company')
  register(@Body() dto: RegisterCompanyDto): Promise<AuthResponse> {
    return this.auth.registerCompany(dto);
  }

  @Public()
  @HttpCode(200)
  @Post('login')
  login(@Body() dto: LoginDto): Promise<AuthResponse> {
    return this.auth.login(dto);
  }

  @Get('me')
  me(@CurrentUser() user: RequestUser): RequestUser {
    return user;
  }
}

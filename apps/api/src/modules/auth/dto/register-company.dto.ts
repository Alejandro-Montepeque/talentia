import { IsEmail, IsString, MinLength } from 'class-validator';
import { RegisterCompanyRequest } from '@talentia/shared';

export class RegisterCompanyDto implements RegisterCompanyRequest {
  @IsString()
  @MinLength(2)
  companyName!: string;

  @IsString()
  @MinLength(2)
  adminName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;
}

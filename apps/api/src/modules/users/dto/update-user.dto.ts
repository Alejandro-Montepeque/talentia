import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { Role, UpdateUserRequest } from '@talentia/shared';

export class UpdateUserDto implements UpdateUserRequest {
  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

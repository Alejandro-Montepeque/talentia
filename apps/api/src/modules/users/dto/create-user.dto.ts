import { IsEmail, IsEnum, IsString, MinLength } from 'class-validator';
import { CreateUserRequest, Role } from '@talentia/shared';

export class CreateUserDto implements CreateUserRequest {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsEnum(Role)
  role!: Role;
}

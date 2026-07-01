import { EnumUserStatus, UserRole } from '@prisma/client';
import { IsEmail, IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  passKey?: string;

  @IsOptional()
  @IsEnum(EnumUserStatus)
  status?: EnumUserStatus;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}


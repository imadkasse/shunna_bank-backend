// src/registration-request/dto/make-request.dto.ts
import {
  IsEmail,
  IsString,
  IsOptional,
  MinLength,
  IsNotEmpty,
} from 'class-validator';

export class MakeRequestDto {
  @IsString()
  @IsNotEmpty()
  full_name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8, { message: 'passKey must be at least 8 characters' })
  passKey: string; // plain text — hashed in service

  @IsOptional()
  @IsString()
  phone_number?: string;
}

import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { AccountType } from '@prisma/client';

export class CreateAccountDto {
  @IsNotEmpty()
  @IsEnum(AccountType)
  account_type: AccountType; // CHECKING, CREDIT

  @IsOptional()
  @IsNumber()
  @Min(0)
  balance?: number = 0;
}

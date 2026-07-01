import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { TransactionType } from '@prisma/client';

export class CreateTransactionDto {
  @IsNotEmpty()
  @IsString()
  account_id: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsNotEmpty()
  @IsEnum(TransactionType)
  type: TransactionType; // DEPOSIT, WITHDRAWAL, TRANSFER

  @IsOptional()
  @IsString()
  description?: string;
}

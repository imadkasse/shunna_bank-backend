import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { TransactionType } from '@prisma/client';

export class SendDto {
  @IsNotEmpty()
  @IsString()
  account_send_id: string;

  @IsNotEmpty()
  @IsString()
  account_recive_id: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsOptional()
  @IsString()
  description?: string;

  // {
  //     account_recive_id,
  //     account_send_id,
  //     amount,
  //     description,
  //   }
}

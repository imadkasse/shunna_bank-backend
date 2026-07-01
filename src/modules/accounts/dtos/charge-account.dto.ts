import { IsNotEmpty, IsNumber, IsPositive } from 'class-validator';

export class ChargeAccountDto {
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  amount: number;
}

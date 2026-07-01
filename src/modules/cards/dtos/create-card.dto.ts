import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { CardType } from '@prisma/client';

export class CreateCardDto {
  @IsNotEmpty()
  @IsString()
  account_id: string;

  // @IsNotEmpty()
  // @IsString()
  // customer_id: string;

  // @IsNotEmpty()
  // @IsString()
  // card_number: string;

  @IsEnum(CardType)
  type: CardType;
}

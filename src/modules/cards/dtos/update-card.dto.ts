import { IsEnum, IsOptional, IsString } from 'class-validator';
import { CardType } from '@prisma/client';

export class UpdateCardDto {
  @IsOptional()
  @IsString()
  card_number?: string;

  @IsOptional()
  @IsString()
  cvv?: string;

  @IsOptional()
  @IsEnum(CardType)
  type?: CardType;

  @IsOptional()
  expiration_date?: Date;
}

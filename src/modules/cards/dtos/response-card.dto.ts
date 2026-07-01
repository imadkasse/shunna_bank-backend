import { CardType } from '@prisma/client';

export class ResponseCardDto {
  id: string;
  account_id: string;
  customer_id: string;
  card_number: string;
  cvv: string;
  type: CardType;
  expiration_date: Date;
  created_at: Date;
  updated_at: Date;
}

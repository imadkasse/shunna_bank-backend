import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCardDto } from '../dtos/create-card.dto';
import { UpdateCardDto } from '../dtos/update-card.dto';
import { Card } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { cardGenerator } from 'src/helpers/cards';
import { CustomersService } from 'src/modules/customers/services/customers.service';
import { AccountsService } from 'src/modules/accounts/services/accounts.service';
@Injectable()
export class CardsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly customerService: CustomersService,
    private readonly accountService: AccountsService,
  ) {}

  async create(createCardDto: CreateCardDto, userId: string): Promise<Card> {
    // extract customer_id , account_id
    const customer_id = await this.customerService
      .findByUserId(userId)
      .then((customer) => customer?.id);
    // encrypt the number card
    const { encryptedCardAES: card_number, hashedCvv: cvv } =
      await cardGenerator();
    const card = await this.prisma.card.create({
      data: {
        ...createCardDto,
        customer_id: customer_id!,
        card_number,
        cvv,
        expiration_date: new Date(Date.now() + 1 * 365 * 24 * 60 * 60 * 1000), // 1 years from now
      },
    });

    return card;
  }

  async findAll(): Promise<Card[]> {
    const cards = await this.prisma.card.findMany({
      include: {
        account: true,
        customer: true,
      },
    });

    return cards;
  }

  async findOne(id: string): Promise<Card> {
    const card = await this.prisma.card.findUnique({
      where: { id },
      include: {
        account: true,
        customer: true,
      },
    });

    if (!card) {
      throw new NotFoundException(`Card with ID ${id} not found`);
    }

    return card;
  }

  async findByAccountId(accountId: string): Promise<Card[]> {
    const cards = await this.prisma.card.findMany({
      where: { account_id: accountId },
      include: {
        account: true,
        customer: true,
      },
    });

    return cards;
  }

  async findByCustomerId(userId: string): Promise<Card[]> {
    const customer_id = await this.customerService
      .findByUserId(userId)
      .then((customer) => customer?.id);
    const cards = await this.prisma.card.findMany({
      where: { customer_id },
    });

    return cards;
  }

  async update(id: string, updateCardDto: UpdateCardDto): Promise<Card> {
    const existingCard = await this.prisma.card.findUnique({
      where: { id },
    });

    if (!existingCard) {
      throw new NotFoundException(`Card with ID ${id} not found`);
    }

    const updatedCard = await this.prisma.card.update({
      where: { id },
      data: updateCardDto,
      include: {
        account: true,
        customer: true,
      },
    });

    return updatedCard;
  }

  async remove(id: string): Promise<boolean> {
    const existingCard = await this.prisma.card.findUnique({
      where: { id },
    });

    if (!existingCard) {
      throw new NotFoundException(`Card with ID ${id} not found`);
    }

    await this.prisma.card.delete({
      where: { id },
      include: {
        account: true,
        customer: true,
      },
    });

    return true;
  }
}

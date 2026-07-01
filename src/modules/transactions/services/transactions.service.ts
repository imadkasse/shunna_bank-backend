import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTransactionDto } from '../dtos/create-transaction.dto';
import {
  Transaction,
  TransactionStatus,
  TransactionType,
} from '@prisma/client';
import { AccountsService } from 'src/modules/accounts/services/accounts.service';
import { SendDto } from '../dtos/send-transaction.dto';
import { CustomersService } from 'src/modules/customers/services/customers.service';

@Injectable()
export class TransactionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly accountService: AccountsService,
    private readonly customerService: CustomersService,
  ) {}

  async create(
    createTransactionDto: CreateTransactionDto,
  ): Promise<Transaction> {
    const { account_id, amount, type, description } = createTransactionDto;

    // Check if account exists
    const account = await this.prisma.account.findUnique({
      where: { id: account_id },
    });

    if (!account) {
      throw new NotFoundException(`Account with ID ${account_id} not found`);
    }

    // Business logic for withdrawal / transfer
    if (
      (type === TransactionType.WITHDRAWAL ||
        type === TransactionType.TRANSFER) &&
      account.balance < amount
    ) {
      throw new BadRequestException('Insufficient balance');
    }

    // Use transaction to ensure consistency
    return this.prisma.$transaction(async (prisma) => {
      // 1. Create the transaction record
      const transaction = await prisma.transaction.create({
        data: {
          account_id,
          amount,
          type,
          description,
          status: TransactionStatus.COMPLETED,
        },
      });

      // 2. Update account balance
      const balanceChange = type === TransactionType.DEPOSIT ? amount : -amount;

      await prisma.account.update({
        where: { id: account_id },
        data: {
          balance: {
            increment: balanceChange,
          },
        },
      });

      return transaction;
    });
  }

  async findAll(accountId?: string): Promise<Transaction[]> {
    return this.prisma.transaction.findMany({
      where: accountId ? { account_id: accountId } : {},
      orderBy: { created_at: 'desc' },
      include: {
        account: true,
      },
    });
  }

  async findOne(id: string): Promise<Transaction> {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id },
      include: {
        account: true,
      },
    });

    if (!transaction) {
      throw new NotFoundException(`Transaction with ID ${id} not found`);
    }

    return transaction;
  }
  async findByAccountId(
    account_id: string,
    query?: {
      type?: TransactionType;
      status?: TransactionStatus;
      page?: string;
      take?: string;
    },
  ): Promise<Transaction[]> {
    // add pagination
    const myTransactions = await this.prisma.transaction.findMany({
      where: {
        account_id,
        type: query?.type,
        status: query?.status,
      },
      orderBy: {
        created_at: 'desc',
      },
      take: query?.take ? Number(query?.take) : undefined,
      skip: query?.page ? Number(query?.page) : undefined,
    });
    return myTransactions;
  }
  async sendToAnotherAccount(
    { account_recive_id, account_send_id, amount, description }: SendDto,
    userId: string,
  ): Promise<Transaction> {
    // customer sender
    const customer = await this.customerService.findByUserId(userId);

    return await this.prisma.$transaction(async (tx) => {
      // check accounts again inside transaction (important)
      const sender = await tx.account.findUnique({
        where: { id: account_send_id },
      });

      const receiver = await tx.account.findUnique({
        where: { id: account_recive_id },
      });

      if (!sender || !receiver) {
        throw new NotFoundException('Accounts not found');
      }
      if (sender.customer_id !== customer?.id) {
        throw new HttpException(
          `The account with Id ${account_send_id} owned by another user`,
          HttpStatus.UNAUTHORIZED,
        );
      }

      if (sender.balance < amount + 500) {
        throw new BadRequestException('Insufficient balance');
      }

      // create transactions
      const transaction = await tx.transaction.create({
        data: {
          account_id: account_send_id,
          amount,
          type: 'TRANSFER',
          description,
        },
      });

      await tx.transaction.create({
        data: {
          account_id: account_recive_id,
          amount,
          type: 'DEPOSIT',
          description,
        },
      });

      // update balances
      await tx.account.update({
        where: { id: account_send_id },
        data: {
          balance: { decrement: amount + 500 },
        },
      });

      await tx.account.update({
        where: { id: account_recive_id },
        data: {
          balance: { increment: amount },
        },
      });

      return transaction;
    });
  }
}

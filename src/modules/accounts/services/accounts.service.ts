import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateAccountDto } from '../dtos/create-account.dto';
import { UpdateAccountDto } from '../dtos/update-account.dto';
import { Account, AccountStatus } from '@prisma/client';
import { CustomersService } from 'src/modules/customers/services/customers.service';

@Injectable()
export class AccountsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly customerService: CustomersService,
  ) {}

  async create(createAccountDto: CreateAccountDto, userId: string) {
    const { account_type, balance } = createAccountDto;

    // Check if customer exists
    const customer = await this.customerService.findByUserId(userId);

    if (!customer) {
      throw new NotFoundException(`Customer not found`);
    }

    return this.prisma.account.create({
      data: {
        customer: { connect: { id: customer.id } },
        account_type: account_type,
        balance: balance ?? 0,
        status: AccountStatus.ACTIVE,
      },
    });
  }

  async findAll() {
    return this.prisma.account.findMany({
      include: {
        customer: true,
      },
    });
  }

  async findOne(id: string) {
    const account = await this.prisma.account.findUnique({
      where: { id },
      include: {
        customer: true,
        transactions: true,
      },
    });

    if (!account) {
      throw new NotFoundException(`Account with ID ${id} not found`);
    }

    return account;
  }

  async update(id: string, updateAccountDto: UpdateAccountDto) {
    const account = await this.prisma.account.findUnique({
      where: { id },
    });

    if (!account) {
      throw new NotFoundException(`Account with ID ${id} not found`);
    }

    return this.prisma.account.update({
      where: { id },
      data: updateAccountDto,
    });
  }

  async remove(id: string) {
    const account = await this.prisma.account.findUnique({
      where: { id },
    });

    if (!account) {
      throw new NotFoundException(`Account with ID ${id} not found`);
    }

    return this.prisma.account.delete({
      where: { id },
    });
  }

  async findByCustomerId(customerId: string) {
    return this.prisma.account.findMany({
      where: { customer_id: customerId },
    });
  }
  async findByUserId(userId: string) {
    return this.prisma.account.findMany({
      where: { customer: { user_id: userId } },
    });
  }

  async chargeBalance(
    id: string,
    amount: number,
    userId: string,
    role: string,
  ) {
    const account = await this.prisma.account.findUnique({
      where: { id },
    });
    const customer_id = await this.customerService
      .findByUserId(userId)
      .then((customer) => customer?.id);
    if (!account) {
      throw new NotFoundException(`Account with ID ${id} not found`);
    }

    // check if the account is active and is owned by the user
    if (account.status !== AccountStatus.ACTIVE) {
      throw new BadRequestException(`Account is not active`);
    }

    if (account.customer_id !== customer_id && role !== 'ADMIN') {
      throw new BadRequestException(`Account is  owned by another user`);
    }

    return this.prisma.$transaction(async (prisma) => {
      const updatedAccount = await prisma.account.update({
        where: { id },
        data: {
          balance: {
            increment: amount - 500, // عمولة
          },
        },
      });

      await prisma.transaction.create({
        data: {
          account_id: id,
          amount,
          type: 'DEPOSIT',
          status: 'COMPLETED',
          description: 'Account balance charged',
        },
      });

      return updatedAccount;
    });
  }
  // async updateBalance(
  //   id: string,
  //   amount: number,
  //   type: 'DEPOSIT' | 'TRANSFER',
  // ): Promise<Account> {
  //   const account = await this.prisma.account.findUnique({
  //     where: {
  //       id,
  //     },
  //   });
  //   if (!account) {
  //     throw new NotFoundException(`Account with ID ${id} not found`);
  //   }

  //   if (type === 'DEPOSIT') {
  //     return this.prisma.account.update({
  //       where: { id },
  //       data: {
  //         balance: { increment: amount },
  //       },
  //     });
  //   }

  //   if (type === 'TRANSFER') {
  //     return this.prisma.account.update({
  //       where: { id },
  //       data: {
  //         balance: { decrement: amount + 500 },
  //       },
  //     });
  //   }
  // }
}

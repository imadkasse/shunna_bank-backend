import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { Customer } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import {
  CreateCustomerDto,
  CustomerResponseDto,
} from '../dtos/create-customer.dto';
import { UpdateCustomerDto } from '../dtos/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    createCustomerDto: CreateCustomerDto,
    userId: string,
  ): Promise<CustomerResponseDto> {
    const existingCustomer = await this.prisma.customer.findUnique({
      where: {
        user_id: userId,
      },
    });
    if (existingCustomer) {
      throw new HttpException(
        'Customer account already exists for this user',
        400,
      );
    }
    const customer = await this.prisma.customer.create({
      data: {
        ...createCustomerDto,
        user_id: userId,
        date_of_birth: new Date(createCustomerDto.date_of_birth),
      },
    });
    return customer;
  }

  async findAll(): Promise<Customer[]> {
    const customers = await this.prisma.customer.findMany();
    return customers;
  }

  async findOne(id: string): Promise<Customer | null> {
    const customer = await this.prisma.customer.findUnique({
      where: { id },
    });

    return customer;
  }

  async findByUserId(userId: string): Promise<Customer | null> {
    const customer = await this.prisma.customer.findUnique({
      where: { user_id: userId },
    });

    return customer;
  }

  async update(
    id: string,
    updateCustomerDto: UpdateCustomerDto,
  ): Promise<Customer> {
    const existingCustomer = await this.prisma.customer.findUnique({
      where: { id },
    });

    if (!existingCustomer) {
      throw new NotFoundException(`Customer with ID "${id}" not found`);
    }

    const data: any = { ...updateCustomerDto };
    if (updateCustomerDto.date_of_birth) {
      data.date_of_birth = new Date(updateCustomerDto.date_of_birth);
    }

    const customer = await this.prisma.customer.update({
      where: { id },
      data,
    });

    return customer;
  }

  async remove(id: string): Promise<Customer> {
    const existingCustomer = await this.prisma.customer.findUnique({
      where: { id },
    });

    if (!existingCustomer) {
      throw new NotFoundException(`Customer with ID "${id}" not found`);
    }

    const customer = await this.prisma.customer.delete({
      where: { id },
    });

    return customer;
  }
}

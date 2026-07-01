import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';

import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prismaService: PrismaService) {}
  // TODO: this accepted By Admin only , need a request to create new account
  async create(createUsersDto: CreateUserDto): Promise<User | null> {
    // hash the passkey before saving to the database
    const hashedPasskey = bcrypt.hashSync(createUsersDto.passKey, 10);

    const user = await this.prismaService.user.create({
      data: {
        email: createUsersDto.email,
        passkey_hash: hashedPasskey,
        // role: createUsersDto.role, 
      },
    });
    return user;
  }

  async findOne(email: string): Promise<User | null> {
    console.log();
    const user = await this.prismaService.user.findUnique({
      where: {
        email,
      },
    });
    return user;
  }
  async findById(id: string): Promise<User | null> {
    const user = await this.prismaService.user.findUnique({
      where: {
        id,
      },
    });

    return user;
  }
  async findAll(): Promise<User[]> {
    const users = await this.prismaService.user.findMany();
    return users;
  }
  async update(id: string, updateUserDto: any): Promise<User> {
    const data: any = { ...updateUserDto };
    if (data.passKey) {
      data.passkey_hash = bcrypt.hashSync(data.passKey, 10);
      delete data.passKey;
    }
    
    return this.prismaService.user.update({
      where: { id },
      data,
    });
  }

  async remove(id: string): Promise<User> {
    return this.prismaService.user.delete({
      where: { id },
    });
  }
}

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
    const hashedPasskey = bcrypt.hashSync(createUsersDto.passkey, 10);

    const user = await this.prismaService.user.create({
      data: {
        email: createUsersDto.email,
        passkey_hash: hashedPasskey,
      },
    });
    return user;
  }

  findAll() {
    return `This action returns all userss`;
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
  // update(id: number, updateUsersDto: UpdateUsersDto) {
  //   return `This action updates a #id users`;
  // }

  remove(id: number) {
    return `This action removes a #id users`;
  }
}

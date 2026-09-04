import { CustomersService } from './../customers/services/customers.service';
import { Injectable, UnauthorizedException } from '@nestjs/common';

import { loginAuthDto } from './dto/login-auth.dto';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { JwtPayload } from './dto/jwt-pyload';
import { CreateUserDto } from '../users/dto/create-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private readonly customersService: CustomersService,
  ) {}
  async validateUser(email: string, passKey: string): Promise<any> {
    const user = await this.usersService.findOne(email);
    if (!user) {
      return null;
    }
    const isPassKeyValid = await bcrypt.compare(passKey, user?.passkey_hash!);
    if (isPassKeyValid) {
      const { passkey_hash, ...result } = user;
      return result;
    }
    return null;
  }
  async login(loginDto: loginAuthDto) {
    const user = await this.validateUser(loginDto.email, loginDto.passKey);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    // if user exists but it
    if (user.status === 'INACTIVE') {
      throw new UnauthorizedException(
        'your account status it`s INVERIFIED please contact the suppport the VERIFIED your account', // can improvment this message
      );
    }
    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };
    // check if user create a customer Account
    const customer = await this.customersService.findByUserId(user.id);

    if (!customer) {
      return {
        accessToken: this.jwtService.sign(payload),
        user: {
          id: user.id,
          email: user.email,
        },
        customerAccount: false,
      };
    }

    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
      },
    };
  }

  async register(createUserDto: CreateUserDto) {
    const existingUser = await this.usersService.findOne(createUserDto.email);
    if (existingUser) {
      throw new UnauthorizedException('Email already in use');
    }

    const newUser = await this.usersService.create({
      email: createUserDto.email,
      passKey: createUserDto.passKey,
      // role: createUserDto.role,
    });
    const payload: JwtPayload = {
      userId: newUser?.id!,
      email: newUser?.email!,
      role: newUser?.role!,
    };
    const accessToken = this.jwtService.sign(payload);
    return {
      accessToken,
      user: {
        id: newUser?.id!,
        email: newUser?.email!,
      },
    };
  }
  async getProfile(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    const { passkey_hash, ...result } = user;
    return result;
  }
  // password=>passkey_hash
  async updatePassword(
    userId: string,
    newPassword: string,
    oldpassword: string,
  ) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    const isOldPasswordValid = await bcrypt.compare(
      oldpassword,
      user.passkey_hash!,
    );
    if (!isOldPasswordValid) {
      throw new UnauthorizedException('Old password is incorrect');
    }
    const updatedUser = await this.usersService.update(userId, {
      passKey: newPassword,
    });
    const { passkey_hash, ...result } = updatedUser;
    return result;
  }
  // TODO : add table requests , after mark from admin call register
}

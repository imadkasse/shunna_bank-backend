import { Injectable, UnauthorizedException } from '@nestjs/common';

import { loginAuthDto } from './dto/login-auth.dto';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { JwtPayload } from './dto/jwt-pyload';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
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

    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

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
      passkey: createUserDto.passKey,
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
    console.log(userId);
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    const { passkey_hash, ...result } = user;
    return result;
  }
  // TODO : add table requests , after mark from admin call register
}

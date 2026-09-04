import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { loginAuthDto } from './dto/login-auth.dto';

import { JwtAuthGuard } from './guards/jwt.guard';
import { CreateUserDto } from '../users/dto/create-user.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: loginAuthDto) {
    return this.authService.login(loginDto);
  }

  @Post('register')
  async register(@Body() createUserDto: CreateUserDto) {
    return this.authService.register(createUserDto);
  }
  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Request() req: any) {
    const userId = req.user.id;
    return this.authService.getProfile(userId);
  }
  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  async updatePassword(
    @Request() req: any,
    @Body() body: { newPassword: string; oldPassword: string },
  ) {
    const userId = req.user.id;
    const { newPassword, oldPassword } = body;
    return this.authService.updatePassword(userId, newPassword, oldPassword);
  }
}

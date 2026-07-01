// src/registration-request/registration-request.controller.ts
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';

import { Roles } from '../auth/decorators/roles.decorator';
import { MakeRequestDto } from './dtos/make-request.dto';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { ReviewRequestDto } from './dtos/review-request.dto';
import { RegistrationRequestService } from './registration-request.service';
import { AdminGuard } from '../auth/guards/admin.guard';

@Controller('registration-requests')
export class RegistrationRequestController {
  constructor(private readonly service: RegistrationRequestService) {}

  // POST /registration-requests — public
  @Post()
  makeRequest(@Body() dto: MakeRequestDto) {
    return this.service.makeRequest(dto);
  }

  // GET /registration-requests — admin
  @Get()
  @Roles('admin')
  @UseGuards(JwtAuthGuard, AdminGuard)
  findAll() {
    return this.service.findAll();
  }

  // GET /registration-requests/pending — admin
  @Get('pending')
  @Roles('admin')
  @UseGuards(JwtAuthGuard, AdminGuard)
  findPending() {
    return this.service.findAllPending();
  }

  // PATCH /registration-requests/:id/review — admin
  @Patch(':id/review')
  @Roles('admin')
  @UseGuards(JwtAuthGuard, AdminGuard)
  reviewRequest(
    @Param('id') id: string,
    @Body() dto: ReviewRequestDto,
    @Request() req: any,
  ) {
    return this.service.reviewRequest(id, dto, req.user.userId);
  }
}

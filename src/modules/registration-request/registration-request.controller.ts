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

import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { MakeRequestDto } from './dtos/make-request.dto';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { ReviewRequestDto } from './dtos/review-request.dto';
import { RegistrationRequestService } from './registration-request.service';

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
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  findAll() {
    return this.service.findAll();
  }

  // GET /registration-requests/pending — admin
  @Get('pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  findPending() {
    return this.service.findAllPending();
  }

  // PATCH /registration-requests/:id/review — admin
  @Patch(':id/review')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  reviewRequest(
    @Param('id') id: string,
    @Body() dto: ReviewRequestDto,
    @Request() req: any,
  ) {
    return this.service.reviewRequest(id, dto, req.user.userId);
  }
}

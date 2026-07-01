// src/registration-request/registration-request.service.ts
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import * as bcrypt from 'bcrypt';

import { PrismaService } from 'src/prisma/prisma.service';
import { MakeRequestDto } from './dtos/make-request.dto';
import { ReviewRequestDto, ReviewStatus } from './dtos/review-request.dto';

@Injectable()
export class RegistrationRequestService {
  constructor(private prisma: PrismaService) {}

  // ─────────────────────────────────────────
  //  makeRequest — public, no auth needed
  // ─────────────────────────────────────────
  async makeRequest(dto: MakeRequestDto) {
    // block duplicate pending request for same email
    const pendingExists = await this.prisma.registrationRequest.findFirst({
      where: { email: dto.email, status: 'pending' },
    });
    if (pendingExists) {
      throw new BadRequestException(
        'A pending request for this email already exists',
      );
    }

    // block already registered emails
    const userExists = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (userExists) {
      throw new BadRequestException('This email is already registered');
    }

    const passkey = await bcrypt.hash(dto.passKey, 10);

    const request = await this.prisma.registrationRequest.create({
      data: {
        full_name: dto.full_name,
        email: dto.email,
        passkey,
        phone_number: dto.phone_number,
      },
      select: {
        request_id: true,
        full_name: true,
        email: true,
        phone_number: true,
        status: true,
        requested_at: true,
      },
    });

    return {
      message: 'Request submitted successfully, awaiting admin review',
      data: request,
    };
  }

  // ─────────────────────────────────────────
  //  reviewRequest — admin only
  // after the process if reject send email to customer with rejection_reason
  // ─────────────────────────────────────────
  async reviewRequest(
    requestId: string,
    dto: ReviewRequestDto,
    adminUserId: string,
  ) {
    const request = await this.prisma.registrationRequest.findUnique({
      where: { request_id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Registration request not found');
    }

    if (request.status !== 'pending') {
      throw new BadRequestException(
        `This request has already been ${request.status}`,
      );
    }

    // ── REJECTED ──────────────────────────
    if (dto.status === ReviewStatus.REJECTED) {
      if (!dto.rejection_reason) {
        throw new BadRequestException(
          'rejection_reason is required when rejecting a request',
        );
      }

      await this.prisma.registrationRequest.update({
        where: { request_id: requestId },
        data: {
          status: 'rejected',
          rejection_reason: dto.rejection_reason,
          reviewed_by: adminUserId,
          reviewed_at: new Date(),
        },
      });

      return { message: 'Request rejected' };
    }

    // ── APPROVED — atomic: user created or nothing created ──
    await this.prisma.$transaction(async (tx) => {
      // hash the passkey

      const newUser = await tx.user.create({
        data: {
          email: request.email,
          passkey_hash: request.passkey,
          status: 'INVERIFIED',
          role: 'CUSTOMER',
        },
      });

      // deleted 
      await tx.registrationRequest.delete({
        where: { request_id: requestId },
      });
    });

    return { message: 'Request approved — user account created' };
  }

  // ─────────────────────────────────────────
  //  helpers for admin dashboard
  // ─────────────────────────────────────────
  findAllPending() {
    return this.prisma.registrationRequest.findMany({
      where: { status: 'pending' },
      orderBy: { requested_at: 'asc' },
      select: {
        request_id: true,
        full_name: true,
        email: true,
        // passkey: true,
        phone_number: true,
        requested_at: true,
      },
    });
  }

  findAll() {
    return this.prisma.registrationRequest.findMany({
      orderBy: { requested_at: 'desc' },
      select: {
        request_id: true,
        full_name: true,
        email: true,
        status: true,
        // passkey: true,
        rejection_reason: true,
        requested_at: true,
        reviewed_at: true,
      },
    });
  }
}

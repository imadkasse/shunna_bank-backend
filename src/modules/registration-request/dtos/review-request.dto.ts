// src/registration-request/dto/review-request.dto.ts
import { IsEnum, IsOptional, IsString } from 'class-validator';

export enum ReviewStatus {
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export class ReviewRequestDto {
  @IsEnum(ReviewStatus)
  status: ReviewStatus;

  @IsOptional()
  @IsString()
  rejection_reason?: string;
}

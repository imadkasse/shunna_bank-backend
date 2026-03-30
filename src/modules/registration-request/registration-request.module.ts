// src/registration-request/registration-request.module.ts
import { Module } from '@nestjs/common';
import { RegistrationRequestController } from './registration-request.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { RegistrationRequestService } from './registration-request.service';

@Module({
  imports: [PrismaModule],
  controllers: [RegistrationRequestController],
  providers: [RegistrationRequestService],
})
export class RegistrationRequestModule {}

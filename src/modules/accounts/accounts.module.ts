import { PrismaModule } from 'src/prisma/prisma.module';
import { UsersModule } from '../users/users.module';
import { AccountsController } from './controllers/accounts.controller';
import { AccountsService } from './services/accounts.service';
import { Module } from '@nestjs/common';
import { CustomersModule } from '../customers/customers.module';

@Module({
  imports: [UsersModule, PrismaModule, CustomersModule],
  controllers: [AccountsController],
  providers: [AccountsService],
  exports: [AccountsService],
})
export class AccountsModule {}

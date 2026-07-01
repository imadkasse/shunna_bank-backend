import { Module } from '@nestjs/common';
import { CardsController } from './controllers/cards.controller';
import { CardsService } from './services/cards.service';
import { PrismaService } from '../../prisma/prisma.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { CustomersModule } from '../customers/customers.module';
import { AccountsModule } from '../accounts/accounts.module';

@Module({
  imports: [PrismaModule, CustomersModule, AccountsModule],
  controllers: [CardsController],
  providers: [CardsService],
  exports: [CardsService],
})
export class CardsModule {}

import { AccountsModule } from './modules/accounts/accounts.module';
import { ConfigModule } from './config/config.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { Module } from '@nestjs/common';
import { RegistrationRequestModule } from './modules/registration-request/registration-request.module';
import { CustomersModule } from './modules/customers/customers.module';
import { CardsModule } from './modules/cards/cards.module';
import { TransactionsModule } from './modules/transactions/transactions.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule,
    AuthModule,
    UsersModule,
    CustomersModule,
    AccountsModule,
    RegistrationRequestModule,
    CardsModule,
    TransactionsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}

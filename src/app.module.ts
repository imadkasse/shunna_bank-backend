import { ConfigModule } from './config/config.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { Module } from '@nestjs/common';
import { RegistrationRequestModule } from './modules/registration-request/registration-request.module';

@Module({
  imports: [ConfigModule, UsersModule, AuthModule, RegistrationRequestModule],
  controllers: [],
  providers: [],
})
export class AppModule {}

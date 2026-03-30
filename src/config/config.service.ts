// ✅ Cleaner config.service.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class ConfigService {
  get databaseUrl(): string {
    const val = process.env.DATABASE_URL;
    if (!val) throw new Error('DATABASE_URL is not set');
    return val;
  }

  get jwtSecret(): string {
    const val = process.env.JWT_SECRET;
    if (!val) throw new Error('JWT_SECRET is not set');
    return val;
  }

  get jwtExpiresIn(): string {
    return process.env.JWT_EXPIRES_IN ?? '7d';
  }

  get port(): number {
    return parseInt(process.env.PORT || '3000', 10);
  }

  get nodeEnv(): string {
    return process.env.NODE_ENV || 'development';
  }
}

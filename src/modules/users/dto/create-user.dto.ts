import { UserRole } from '@prisma/client';

export class CreateUserDto {
  email: string;
  passKey: string;
  // role: UserRole;
}

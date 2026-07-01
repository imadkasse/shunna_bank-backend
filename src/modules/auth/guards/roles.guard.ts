// src/auth/guards/roles.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Injectable()
export class RolesGuard implements CanActivate {
  private requiredRoles: UserRole[] | null;
  constructor(
    private reflector: Reflector,
    requiredRoles?: UserRole[],
  ) {
    this.requiredRoles = requiredRoles ?? null;
  }

  canActivate(context: ExecutionContext): boolean {
    const decoratorRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    const requiredRoles = decoratorRoles;
    if (!requiredRoles) {
      return true;
    }

    /* eslint-disable @typescript-eslint/no-unsafe-assignment */
    const request = context.switchToHttp().getRequest();

    /* eslint-disable @typescript-eslint/no-unsafe-member-access */
    const user = request.user;
    if (requiredRoles.includes(user?.role.toLowerCase())) {
      return true;
    } else {
      throw new UnauthorizedException(
        'You are not authorized to access this route',
      );
    }
  }
}

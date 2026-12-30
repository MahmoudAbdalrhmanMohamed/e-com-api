import { SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';

export const ROLES_KEY = 'Roles';
export const Roles = (...Roles: Role[]) => SetMetadata(ROLES_KEY, Roles);

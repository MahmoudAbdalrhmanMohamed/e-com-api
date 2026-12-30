import { Role } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiPropertyOptional({
    description: "User's first name.",
    type: String,
    example: 'Morgan',
    nullable: true,
  })
  firstName?: string | null;

  @ApiPropertyOptional({
    description: "User's last name.",
    type: String,
    example: 'Smith',
    nullable: true,
  })
  lastName?: string | null;

  @ApiProperty({
    description: "User's email address.",
    example: 'morgan@example.com',
    format: 'email',
  })
  email: string;

  @ApiProperty({
    description: 'Unique identifier for the user.',
    example: '00d60dea-7912-4064-b018-1431e7643267',
    format: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'The user account role.',
    enum: Role,
    example: Role.USER,
  })
  role: Role;

  @ApiProperty({
    description: 'When the user account was created.',
    example: '2026-12-22T22:16:24.992Z',
    format: 'date-time',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'When the user account was last updated.',
    example: '2026-12-22T22:16:25.299Z',
    format: 'date-time',
  })
  updatedAt: Date;
}

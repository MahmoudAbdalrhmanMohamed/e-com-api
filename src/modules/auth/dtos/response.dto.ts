import { Role } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AuthUserDto {
  @ApiProperty({
    description: 'Unique identifier for the user.',
    example: '00d60dea-7912-4064-b018-1431e7643267',
    format: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: "User's email address.",
    example: 'alex@example.com',
    format: 'email',
  })
  email: string;

  @ApiPropertyOptional({
    description: "User's first name.",
    type: String,
    example: 'Alex',
    nullable: true,
  })
  firstName?: string | null;

  @ApiPropertyOptional({
    description: "User's last name.",
    type: String,
    example: 'Morgan',
    nullable: true,
  })
  lastName?: string | null;

  @ApiProperty({
    description: 'The user account role.',
    enum: Role,
    example: Role.USER,
  })
  role: Role;
}

export class ResponseDto {
  @ApiProperty({ description: 'Short-lived access JWT.' })
  accessToken: string;

  @ApiProperty({
    description: 'Refresh JWT used to obtain a new access token.',
  })
  refreshToken: string;

  @ApiProperty({ type: AuthUserDto })
  user: AuthUserDto;
}

import { Role } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AuthUserDto {
  @ApiProperty({ example: 'clx123abc' })
  id: string;

  @ApiProperty({ example: 'alex@example.com', format: 'email' })
  email: string;

  @ApiPropertyOptional({ example: 'Alex', nullable: true })
  firstName?: string | null;

  @ApiPropertyOptional({ example: 'Morgan', nullable: true })
  lastName?: string | null;

  @ApiProperty({ enum: Role, example: Role.USER })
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

import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsStrongPassword,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class register {
  @ApiProperty({
    description: "User's email address.",
    example: 'alex@example.com',
    format: 'email',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'Must satisfy the configured strong-password rules.',
    example: 'StrongPassword123!',
    format: 'password',
    minLength: 8,
  })
  @IsNotEmpty()
  @IsString()
  @IsStrongPassword()
  password: string;

  @ApiPropertyOptional({
    description: "User's first name.",
    example: 'Morgan',
  })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiPropertyOptional({
    description: "User's last name.",
    example: 'Smith',
  })
  @IsString()
  @IsOptional()
  lastName?: string;
}

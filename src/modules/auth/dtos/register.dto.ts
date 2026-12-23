import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsStrongPassword,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class register {
  @ApiProperty({ example: 'alex@example.com', format: 'email' })
  @IsEmail()
  @ApiProperty({
    example: 'StrongPassword123!',
    minLength: 8,
    description: 'Must satisfy the configured strong-password rules.',
  })
  @IsNotEmpty()
  email: string;

  @IsNotEmpty()
  @ApiPropertyOptional({ example: 'O}O2&5Ray!c6' })
  @IsString()
  @IsStrongPassword()
  password: string;

  @ApiPropertyOptional({ example: 'Morgan' })
  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;
}

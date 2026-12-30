import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    description: "User's email address.",
    example: 'alex@example.com',
    format: 'email',
  })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({
    description: "User's password.",
    example: 'StrongPassword123!',
    format: 'password',
  })
  @IsNotEmpty()
  @IsString()
  password: string;
}

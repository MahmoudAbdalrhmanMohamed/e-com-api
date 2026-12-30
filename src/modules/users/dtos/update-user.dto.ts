import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString } from 'class-validator';
export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    description: "User's first name.",
    type: String,
    example: 'Morgan',
    nullable: true,
  })
  firstName?: string | null;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    description: "User's last name.",
    type: String,
    example: 'Smith',
    nullable: true,
  })
  lastName?: string | null;

  @IsOptional()
  @IsEmail()
  @ApiPropertyOptional({
    description: "User's email address.",
    example: 'morgan@example.com',
    format: 'email',
  })
  email?: string;
}

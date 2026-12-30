import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsStrongPassword } from 'class-validator';

export class UpdatePorfilePasswordDto {
  @ApiProperty({
    description: "User's current password.",
    example: 'CurrentPassword123!',
    format: 'password',
    minLength: 8,
  })
  @IsNotEmpty()
  @IsStrongPassword()
  currentPssword: string;

  @ApiProperty({
    description:
      'New password. Must satisfy the configured strong-password rules and differ from the current password.',
    example: 'NewStrongPassword123!',
    format: 'password',
    minLength: 8,
  })
  @IsStrongPassword()
  @IsNotEmpty()
  newPassword: string;

  @ApiProperty({
    description: 'Confirmation of the new password. Must match newPassword.',
    example: 'NewStrongPassword123!',
    format: 'password',
    minLength: 8,
  })
  @IsStrongPassword()
  @IsNotEmpty()
  confirmPassword: string;
}

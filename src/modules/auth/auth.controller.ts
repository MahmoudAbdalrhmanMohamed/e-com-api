import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { ResponseDto } from './dtos/response.dto.js';
import { registerDto } from './dtos/registerDto.dto.js';
import { refreshTokenGuard } from '../../guards/refresh-token.guard.js';
import { GetUser } from '../../common/decoratoers/get-user.decoratoer.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post()
  async register(@Body() body: registerDto): Promise<ResponseDto> {
    return await this.authService.register(body);
  }

  @UseGuards(refreshTokenGuard)
  async refreshToken(@GetUser('id') userId: string): Promise<ResponseDto> {
    return await this.authService.refreshToken(userId)
  }
}

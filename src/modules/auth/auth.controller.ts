import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { ResponseDto } from './dtos/response.dto.js';
import { registerDto } from './dtos/registerDto.dto.js';
import { RefreshTokenGuard } from '../../guards/refresh-token.guard.js';
import { GetUser } from '../../common/decoratoers/get-user.decoratoer.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post()
  async register(@Body() body: registerDto): Promise<ResponseDto> {
    return await this.authService.register(body);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RefreshTokenGuard)
  async refresh(
    @GetUser('userId') userId: string,
    @GetUser('refreshToken') refreshToken: string,
  ): Promise<ResponseDto> {
    return await this.authService.refresh(userId, refreshToken);
  }
}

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
import { register } from './dtos/register.dto.js';
import { RefreshTokenGuard } from '../../guards/refresh-token.guard.js';
import { GetUser } from '../../common/decorators/get-user.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { LoginDto } from './dtos/login.dto.js';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

@Controller('auth')
@ApiTags('Authentication')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiCreatedResponse({ description: 'Account created.', type: ResponseDto })
  @ApiBadRequestResponse({ description: 'Request validation failed.' })
  @ApiConflictResponse({
    description: 'An account with this email already exists.',
  })
  @ApiInternalServerErrorResponse({
    description: 'Failed to register user.',
  })
  async register(@Body() body: register): Promise<ResponseDto> {
    return await this.authService.register(body);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RefreshTokenGuard)
  @ApiBearerAuth('refresh-token')
  @ApiOperation({ summary: 'Refresh the access and refresh tokens' })
  @ApiOkResponse({ description: 'Tokens refreshed.', type: ResponseDto })
  @ApiUnauthorizedResponse({
    description: 'Refresh token is missing or invalid.',
  })
  async refresh(
    @GetUser('userId') userId: string,
    @GetUser('refreshToken') refreshToken: string,
  ): Promise<ResponseDto> {
    return await this.authService.refresh(userId, refreshToken);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Log out the authenticated user' })
  @ApiCreatedResponse({
    description: 'Refresh token invalidated.',
    schema: {
      type: 'object',
      required: ['message'],
      properties: {
        message: { type: 'string', example: 'sucessfully loged out ' },
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Access token is missing or invalid.',
  })
  async logout(@GetUser('id') userId: string): Promise<{ message: string }> {
    await this.authService.logout(userId);

    return { message: 'sucessfully loged out ' };
  }

  @Post('login')
  @ApiOperation({ summary: 'Sign in with email and password' })
  @ApiCreatedResponse({
    description: 'Signed in successfully.',
    type: ResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Request validation failed.' })
  @ApiUnauthorizedResponse({ description: 'Email or password is incorrect.' })
  async login(@Body() loginDto: LoginDto): Promise<ResponseDto> {
    return await this.authService.login(loginDto);
  }
}

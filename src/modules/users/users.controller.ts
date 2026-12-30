import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../guards/roles.guard.js';
import { UsersService } from './users.service.js';
import { UserResponseDto } from './dtos/user-response.dto.js';
import type { RequestWithUser } from './interfaces/request-user.interface.js';
import { Role, User } from '@prisma/client';
import { UpdateUserDto } from './dtos/update-user.dto.js';
import { GetUser } from '../../common/decorators/get-user.decorator.js';
import { UpdatePorfilePasswordDto } from './dtos/update-profile-password.dto.js';
import { Roles } from '../../common/decorators/roles.decorator.js';

@ApiTags('Users')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get the authenticated user profile' })
  @ApiOkResponse({
    description: 'Authenticated user profile retrieved.',
    type: UserResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Access token is missing or invalid.',
  })
  @ApiNotFoundResponse({ description: 'User not found.' })
  async profile(@Req() req: RequestWithUser): Promise<UserResponseDto> {
    return await this.usersService.findOne(req.user.id);
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'List all users (admin only)' })
  @ApiOkResponse({
    description: 'Users retrieved, ordered by creation date descending.',
    type: UserResponseDto,
    isArray: true,
  })
  @ApiUnauthorizedResponse({
    description: 'Access token is missing or invalid.',
  })
  @ApiForbiddenResponse({ description: 'Admin role is required.' })
  async findAll(): Promise<UserResponseDto[]> {
    return await this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a user by ID' })
  @ApiParam({
    name: 'id',
    description: 'User UUID.',
    example: '00d60dea-7912-4064-b018-1431e7643267',
    format: 'uuid',
  })
  @ApiOkResponse({
    description: 'User retrieved.',
    type: UserResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Access token is missing or invalid.',
  })
  @ApiNotFoundResponse({ description: 'User not found.' })
  async findOne(@Param() userId: string): Promise<UserResponseDto> {
    return await this.usersService.findOne(userId);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update the authenticated user profile' })
  @ApiBody({ type: UpdateUserDto })
  @ApiOkResponse({
    description: 'User profile updated.',
    type: UserResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Request validation failed.' })
  @ApiUnauthorizedResponse({
    description:
      'Access token is missing or invalid, or the requested email is already in use.',
  })
  @ApiNotFoundResponse({ description: 'User not found.' })
  async updateProfile(
    userId: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return await this.usersService.update(userId, updateUserDto);
  }

  @Patch('me/password')
  @ApiOperation({ summary: 'Change the authenticated user password' })
  @ApiBody({ type: UpdatePorfilePasswordDto })
  @ApiOkResponse({
    description: 'Password updated successfully.',
    schema: {
      type: 'object',
      required: ['message'],
      properties: {
        message: { type: 'string', example: 'Password updated successfully' },
      },
    },
  })
  @ApiBadRequestResponse({
    description:
      'Request validation failed, confirmation does not match, or new password matches the current password.',
  })
  @ApiUnauthorizedResponse({
    description:
      'Access token is missing or invalid, or current password is incorrect.',
  })
  @ApiNotFoundResponse({ description: 'User not found.' })
  async changePorfilePassword(
    @GetUser('id') userId: string,
    @Body() updatePorfilePasswordDto: UpdatePorfilePasswordDto,
  ): Promise<{ message: string }> {
    return await this.usersService.updatePorfilePassword(
      userId,
      updatePorfilePasswordDto,
    );
  }

  @Delete('me')
  @ApiOperation({ summary: 'Delete the authenticated user account' })
  @ApiOkResponse({
    description: 'User account deleted.',
    schema: {
      type: 'object',
      required: ['message'],
      properties: {
        message: { type: 'string', example: 'successfuly deleted the user' },
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Access token is missing or invalid.',
  })
  @ApiNotFoundResponse({ description: 'User not found.' })
  async deleteProfile(
    @GetUser('id') userId: string,
  ): Promise<{ message: string }> {
    return await this.usersService.delete(userId);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete a user by ID (admin only)' })
  @ApiParam({
    name: 'id',
    description: 'User UUID.',
    example: '00d60dea-7912-4064-b018-1431e7643267',
    format: 'uuid',
  })
  @ApiOkResponse({
    description: 'User account deleted.',
    schema: {
      type: 'object',
      required: ['message'],
      properties: {
        message: { type: 'string', example: 'successfuly deleted the user' },
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Access token is missing or invalid.',
  })
  @ApiForbiddenResponse({ description: 'Admin role is required.' })
  @ApiNotFoundResponse({ description: 'User not found.' })
  async deleteUser(@Param('id') userId: string): Promise<{ message: string }> {
    return await this.usersService.delete(userId);
  }
}

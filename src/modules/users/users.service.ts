import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UserResponseDto } from './dtos/user-response.dto.js';
import { UpdateUserDto } from './dtos/update-user.dto.js';
import { UpdatePorfilePasswordDto } from './dtos/update-profile-password.dto.js';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async findOne(userId: string): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        createdAt: true,
        updatedAt: true,
        password: false,
      },
    });
    if (!user) {
      throw new NotFoundException('not found user');
    }
    return user;
  }

  async findAll(): Promise<UserResponseDto[]> {
    return await this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        password: false,
        firstName: true,
        lastName: true,
        createdAt: true,
        updatedAt: true,
        role: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(
    userId: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('not found user');
    }

    if (user.email && user.email !== updateUserDto.email) {
      const emailToken = await this.prisma.user.findUnique({
        where: { email: updateUserDto.email },
      });
      if (emailToken) {
        throw new UnauthorizedException();
      }
    }
    const updateUser = await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: updateUserDto,
      select: {
        id: true,
        email: true,
        password: false,
        firstName: true,
        lastName: true,
        createdAt: true,
        updatedAt: true,
        role: true,
      },
    });

    return updateUser;
  }

  async updatePorfilePassword(
    userId: string,
    updatePorfilePasswordDto: UpdatePorfilePasswordDto,
  ): Promise<{ message: string }> {
    const { newPassword, currentPssword, confirmPassword } =
      updatePorfilePasswordDto;

    if (newPassword !== confirmPassword) {
      throw new BadRequestException(
        'New password and confirmation do not match',
      );
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('not found user');
    }

    const isPasswordVaild = await bcrypt.compare(currentPssword, user.password);

    if (!isPasswordVaild) {
      throw new UnauthorizedException('password not matched');
    }

    const isSamePassword = await bcrypt.compare(newPassword, user.password);

    if (isSamePassword) {
      throw new BadRequestException(
        'New password must differ from the current password',
      );
    }

    const hashedPassword = await bcrypt.hash(
      newPassword,
      this.configService.get<string>('BCRYPT_ROUNDS') ?? 10,
    );

    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
    return { message: 'Password updated successfully' };
  }

  async delete(userId: string): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) throw new NotFoundException();

    await this.prisma.user.delete({ where: { id: userId } });

    return { message: 'successfuly deleted the user' };
  }
}

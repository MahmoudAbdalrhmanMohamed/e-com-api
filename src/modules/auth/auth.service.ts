import {
  Body,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { registerDto } from './dtos/registerDto.dto.js';
import { ResponseDto } from './dtos/response.dto.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { JwtService } from '@nestjs/jwt';
import { randomBytes } from 'crypto';
import { createHash } from 'node:crypto';

const bcrypt = require('bcrypt');

@Injectable()
export class AuthService {
  private readonly slatsRounds = 10;
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}
  async register(body: registerDto): Promise<ResponseDto> {
    const { email, password, firstName, lastName } = body;

    const exitingUser = await this.prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (exitingUser) {
      throw new ConflictException('User already exists');
    }

    try {
      const hashedPassword = await bcrypt.hash(password, this.slatsRounds);

      const user = await this.prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          firstName,
          lastName,
          role: 'USER',
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          password: false,
        },
      });

      const tokens = await this.generateTokens(user.id, user.email);

      // const hashedRefreshToken = createHash('sha256')
      //   .update(tokens.refreshToken)
      //   .digest('hex');
      // await this.updateRefreshToken(user.id, hashedRefreshToken);
      await this.updateRefreshToken(user.id, tokens.refreshToken);

      return {
        ...tokens,
        user,
      };
    } catch (error) {
      console.error('Error registering user:', error);
      throw new InternalServerErrorException('Failed to register user');
    }
  }

  async generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email };
    const refreshId = randomBytes(32).toString('hex');

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        expiresIn: '15m',
        secret: process.env.JWT_ACCESS_SECRET,
      }),
      this.jwtService.signAsync(
        {
          ...payload,
          jti: refreshId,
        },
        {
          expiresIn: '7d',
          secret: process.env.JWT_REFRESH_SECRET,
        },
      ),
    ]);
    return { accessToken, refreshToken };
  }

  async updateRefreshToken(
    userId: string,
    refreshToken: string,
  ): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken },
    });
  }

  async refreshToken(userId: string): Promise<ResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        password: false,
      },
    });

    if (!user) {
      throw new UnauthorizedException('user not found');
    }

    const tokens = await this.generateTokens(user.id, user.email);
    await this.updateRefreshToken(user.id, tokens.refreshToken);
    return { ...tokens, user };
  }
}

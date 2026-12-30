import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { register } from './dtos/register.dto.js';
import { ResponseDto } from './dtos/response.dto.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { LoginDto } from './dtos/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(body: register): Promise<ResponseDto> {
    const { email, password, firstName, lastName } = body;

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('User already exists');
    }

    try {
      const bcryptRounds = Number(
        this.configService.get<string>('BCRYPT_ROUNDS') ?? 10,
      );
      const hashedPassword = await bcrypt.hash(password, bcryptRounds);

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
        expiresIn: (this.configService.get<string>('ACCESS_TOKEN_TTL') ??
          '15m') as JwtSignOptions['expiresIn'],
        secret: process.env.JWT_SECRET,
      }),
      this.jwtService.signAsync(
        {
          ...payload,
          jti: refreshId,
        },
        {
          expiresIn: (this.configService.get<string>('REFRESH_TOKEN_TTL') ??
            '7d') as JwtSignOptions['expiresIn'],
          secret: process.env.JWT_REFRESH_SECRET,
        },
      ),
    ]);

    return { accessToken, refreshToken };
  }

  // Rotates: the presented token stops working the moment a new pair is issued,
  // because the stored hash is replaced.
  async refresh(
    userId: string,
    presentedRefreshToken: string,
  ): Promise<ResponseDto> {
    return this.refreshToken(userId, presentedRefreshToken);
  }

  async refreshToken(
    userId: string,
    presentedRefreshToken: string,
  ): Promise<ResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        refreshToken: true,
      },
    });

    if (!user || !user.refreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (!this.matchesStoredHash(presentedRefreshToken, user.refreshToken)) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokens = await this.generateTokens(user.id, user.email);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    const safeUser = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    };

    return { ...tokens, user: safeUser };
  }

  async updateRefreshToken(
    userId: string,
    refreshToken: string,
  ): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: this.hashToken(refreshToken) },
    });
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private matchesStoredHash(presented: string, storedHash: string): boolean {
    const presentedHash = Buffer.from(this.hashToken(presented), 'hex');
    const stored = Buffer.from(storedHash, 'hex');
    if (presentedHash.length !== stored.length) {
      return false;
    }
    return timingSafeEqual(presentedHash, stored);
  }

  async logout(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }

  async login(loginDto: LoginDto): Promise<ResponseDto> {
    const { email, password } = loginDto;
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        password: true,
      },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('user not unauthoized');
    }

    const { password: _password, ...safeUser } = user;
    const tokens = await this.generateTokens(user.id, user.email);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return { user: safeUser, ...tokens };
  }
}

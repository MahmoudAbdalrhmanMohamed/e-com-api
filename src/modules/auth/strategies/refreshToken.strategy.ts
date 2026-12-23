import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { PrismaService } from '../../../prisma/prisma.service.js';
import * as bcrypt from 'bcrypt';
type RefreshPayload = { sub: string; email: string };

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    private configService: ConfigService,
    private prismaService: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      ignoreExpiration: false,
      passReqToCallback: true,
    });
  }

  // The signature and expiry are checked by passport; matching the presented token
  // against the stored hash is the service's job, so the raw token is handed over.
  async validate(req: Request, payload: RefreshPayload) {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedException('refresh token not provided');
    }
    const refreshToken = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!refreshToken) {
      throw new UnauthorizedException('refresh token is empty');
    }

    const user = await this.prismaService.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, refreshToken: true },
    });
    if (!user || !user.refreshToken) {
      throw new UnauthorizedException(
        'user not found or invaild refresh token',
      );
    }

    const refreshTokenMatches = await bcrypt.compare(
      user.refreshToken,
      refreshToken,
    );
    if (!refreshTokenMatches) {
      throw new UnauthorizedException('invaild refresh token');
    }

    return { userId: user.id, refreshToken };
  }
}

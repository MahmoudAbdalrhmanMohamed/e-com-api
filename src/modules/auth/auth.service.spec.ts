import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';

const sha256 = (value: string) =>
  createHash('sha256').update(value).digest('hex');

const publicUser = {
  id: 'user-1',
  email: 'applicant@example.com',
  firstName: 'Mahmoud',
  lastName: 'Abdelrahman',
  role: 'USER',
};

describe('AuthService', () => {
  let service: AuthService;
  let prisma: {
    user: {
      findUnique: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
    };
  };
  let jwt: { signAsync: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn().mockResolvedValue({}),
      },
    };
    jwt = { signAsync: vi.fn().mockResolvedValue('signed-token') };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
        {
          provide: ConfigService,
          useValue: {
            get: (_key: string, defaultValue?: unknown) => defaultValue,
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('stores a hash of the refresh token, never the token itself', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue(publicUser);

    await service.register({
      email: publicUser.email,
      password: 'Str0ng!pass1',
    });

    const stored = prisma.user.update.mock.calls[0][0].data.refreshToken;
    expect(stored).not.toBe('signed-token');
    expect(stored).toBe(sha256('signed-token'));
    expect(stored).toMatch(/^[0-9a-f]{64}$/);
  });

  it('rejects a refresh token whose hash does not match the stored one', async () => {
    prisma.user.findUnique.mockResolvedValue({
      ...publicUser,
      refreshToken: sha256('the-token-that-was-issued'),
    });

    await expect(
      service.refresh('user-1', 'a-different-token'),
    ).rejects.toThrow(UnauthorizedException);
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('rejects a refresh for a user with no stored token', async () => {
    prisma.user.findUnique.mockResolvedValue({
      ...publicUser,
      refreshToken: null,
    });

    await expect(service.refresh('user-1', 'anything')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('issues a new pair and rotates the stored hash on a matching token', async () => {
    prisma.user.findUnique.mockResolvedValue({
      ...publicUser,
      refreshToken: sha256('signed-token'),
    });
    jwt.signAsync
      .mockResolvedValueOnce('new-access-token')
      .mockResolvedValueOnce('new-refresh-token');

    const result = await service.refresh('user-1', 'signed-token');

    expect(result.accessToken).toBe('new-access-token');
    expect(result.refreshToken).toBe('new-refresh-token');
    expect(result.user).not.toHaveProperty('refreshToken');
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { refreshToken: sha256('new-refresh-token') },
    });
    expect(prisma.user.update.mock.calls[0][0].data.refreshToken).not.toBe(
      sha256('signed-token'),
    );
  });
});

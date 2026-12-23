import { RequestMethod } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { RefreshTokenGuard } from '../../guards/refresh-token.guard.js';

describe('AuthController', () => {
  let controller: AuthController;
  const authService = {
    register: vi.fn(),
    refresh: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('exposes POST /auth/refresh guarded by the refresh token guard', () => {
    const handler = Object.getOwnPropertyDescriptor(
      AuthController.prototype,
      'refresh',
    )?.value as () => unknown;

    expect(Reflect.getMetadata('path', handler)).toBe('refresh');
    expect(Reflect.getMetadata('method', handler)).toBe(RequestMethod.POST);
    expect(Reflect.getMetadata('__guards__', handler)).toContain(
      RefreshTokenGuard,
    );
  });

  it('passes the user id and presented token from the strategy to the service', async () => {
    authService.refresh.mockResolvedValue({ accessToken: 'a', refreshToken: 'r' });

    await controller.refresh('user-1', 'presented-token');

    expect(authService.refresh).toHaveBeenCalledWith('user-1', 'presented-token');
  });
});

// test/infra/nest/jwt-auth-guard.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from '../../../src/infra/nest/guards/JwtAuthGuard.js';
import { TokenProvider } from '../../../src/domain/services/TokenProvider.js';
import type { UserOutputDTO } from '../../../src/application/user/dto/UserOutputDTO.js';

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;
  let tokenProvider: TokenProvider;

  beforeEach(() => {
    tokenProvider = {
      verify: async <T>(token: string): Promise<T> => {
        if (token === 'valid-token') {
          return { id: '123', username: 'testuser', role: 'USER' } as T;
        }
        throw new Error('Invalid token');
      },
    } as TokenProvider;

    guard = new JwtAuthGuard(tokenProvider);
  });

  it('deve retornar true para token válido', async () => {
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({
          headers: { authorization: 'Bearer valid-token' },
        }),
      }),
    } as ExecutionContext;

    const result = await guard.canActivate(context);
    expect(result).toBe(true);
  });

  it('deve injetar usuário no request', async () => {
    const request: any = {
      headers: { authorization: 'Bearer valid-token' },
    };

    const context = {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as ExecutionContext;

    await guard.canActivate(context);
    expect(request.user).toBeDefined();
    expect(request.user.username).toBe('testuser');
  });

  it('deve lançar UnauthorizedException sem token', async () => {
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({ headers: {} }),
      }),
    } as ExecutionContext;

    await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
  });

  it('deve lançar UnauthorizedException com token inválido', async () => {
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({
          headers: { authorization: 'Bearer invalid-token' },
        }),
      }),
    } as ExecutionContext;

    await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
  });

  it('deve lançar UnauthorizedException sem header authorization', async () => {
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({ headers: {} }),
      }),
    } as ExecutionContext;

    await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
  });
});
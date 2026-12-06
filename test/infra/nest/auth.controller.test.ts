// test/infra/nest/auth.controller.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from '../../../src/infra/nest/controllers/AuthController.js';
import { RegisterUserUseCase } from '../../../src/application/user/useCase/RegisterUserUseCase.js';
import { LoginUserUseCase } from '../../../src/application/user/useCase/LoginUserUseCase.js';

describe('AuthController', () => {
  let controller: AuthController;
  let registerUseCase: any;
  let loginUseCase: any;

  beforeEach(async () => {
    registerUseCase = { execute: vi.fn() };
    loginUseCase = { execute: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: RegisterUserUseCase, useValue: registerUseCase },
        { provide: LoginUserUseCase, useValue: loginUseCase },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('deve registrar usuário e definir cookie', async () => {
    const mockUser = { id: '1', username: 'test', nomeGlobal: 'Test', role: 'USER', createdAt: new Date() };
    registerUseCase.execute.mockResolvedValue({
      user: mockUser,
      sessionId: 'session-123',
      expiresAt: new Date(Date.now() + 3600000),
    });

    const mockRes = {
      cookie: vi.fn(),
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    } as any;

    await controller.register({ username: 'test', password: 'Senha123!', nomeGlobal: 'Test' }, mockRes);

    expect(registerUseCase.execute).toHaveBeenCalled();
    expect(mockRes.cookie).toHaveBeenCalledWith('session', 'session-123', expect.objectContaining({
      httpOnly: true,
      sameSite: 'strict',
      path: '/',
    }));
    expect(mockRes.status).toHaveBeenCalledWith(201);
    expect(mockRes.json).toHaveBeenCalledWith(mockUser);
  });

  it('deve fazer login e definir cookie', async () => {
    const mockUser = { id: '1', username: 'test', nomeGlobal: 'Test', role: 'USER', createdAt: new Date() };
    loginUseCase.execute.mockResolvedValue({
      user: mockUser,
      sessionId: 'session-123',
      expiresAt: new Date(Date.now() + 3600000),
    });

    const mockRes = {
      cookie: vi.fn(),
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    } as any;

    await controller.login({ username: 'test', password: 'Senha123!' }, mockRes);

    expect(loginUseCase.execute).toHaveBeenCalled();
    expect(mockRes.cookie).toHaveBeenCalledWith('session', 'session-123', expect.objectContaining({
      httpOnly: true,
      sameSite: 'strict',
      path: '/',
    }));
    expect(mockRes.status).toHaveBeenCalledWith(200);
    expect(mockRes.json).toHaveBeenCalledWith(mockUser);
  });
});
// test/infra/nest/user.controller.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from '../../../src/infra/nest/controllers/UserController.js';
import { GetUserProfileUseCase } from '../../../src/application/user/useCase/GetUserProfileUseCase.js';
import { UpdateUserProfileUseCase } from '../../../src/application/user/useCase/UpdateUserProfileUseCase.js';
import { DeleteUserUseCase } from '../../../src/application/user/useCase/DeleteUserUseCase.js';
import { USER_REPOSITORY_TOKEN, SESSION_REPOSITORY_TOKEN } from '../../../src/infra/nest/guards/SessionGuard.js';

describe('UserController', () => {
  let controller: UserController;
  let getUserProfileUseCase: any;
  let updateUserProfileUseCase: any;
  let deleteUserUseCase: any;

  beforeEach(async () => {
    getUserProfileUseCase = { execute: vi.fn() };
    updateUserProfileUseCase = { execute: vi.fn() };
    deleteUserUseCase = { execute: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        { provide: GetUserProfileUseCase, useValue: getUserProfileUseCase },
        { provide: UpdateUserProfileUseCase, useValue: updateUserProfileUseCase },
        { provide: DeleteUserUseCase, useValue: deleteUserUseCase },
        // Mocks dos repositórios exigidos pelo SessionGuard
        { provide: USER_REPOSITORY_TOKEN, useValue: {} },
        { provide: SESSION_REPOSITORY_TOKEN, useValue: {} },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
  });

  it('deve retornar perfil do usuário', async () => {
    const mockUser = { id: '1', username: 'test', nomeGlobal: 'Test', role: 'USER', createdAt: new Date() };
    getUserProfileUseCase.execute.mockResolvedValue(mockUser);

    const req = { user: { id: '1' } } as any;
    const result = await controller.getProfile(req);

    expect(getUserProfileUseCase.execute).toHaveBeenCalledWith('1');
    expect(result).toEqual(mockUser);
  });

  it('deve atualizar perfil do usuário', async () => {
    const mockUser = { id: '1', username: 'test', nomeGlobal: 'Updated', role: 'USER', createdAt: new Date() };
    updateUserProfileUseCase.execute.mockResolvedValue(mockUser);

    const req = { user: { id: '1' } } as any;
    const input = { nomeGlobal: 'Updated' };
    const result = await controller.updateProfile(req, input);

    expect(updateUserProfileUseCase.execute).toHaveBeenCalledWith({ ...input, userId: '1' });
    expect(result).toEqual(mockUser);
  });

  it('deve deletar usuário', async () => {
    deleteUserUseCase.execute.mockResolvedValue(undefined);

    const req = { user: { id: '1' } } as any;
    const input = { password: 'Senha123!' };
    
    await controller.deleteUser(req, input);

    expect(deleteUserUseCase.execute).toHaveBeenCalledWith({ ...input, userId: '1' });
  });
});
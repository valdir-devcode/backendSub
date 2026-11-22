// tests/application/user/useCase/login-user.use-case.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { LoginUserUseCase } from '../../../../src/application/user/useCase/login-user.use-case.js';
import {
  createMockRepository,
  createMockHashProvider,
  createMockTokenProvider,
  createMockUser,
} from '../mocks.js';

describe('LoginUserUseCase', () => {
  let useCase: LoginUserUseCase;
  let repository: ReturnType<typeof createMockRepository>;
  let hashProvider: ReturnType<typeof createMockHashProvider>;
  let tokenProvider: ReturnType<typeof createMockTokenProvider>;

  beforeEach(() => {
    repository = createMockRepository();
    hashProvider = createMockHashProvider();
    tokenProvider = createMockTokenProvider();
    useCase = new LoginUserUseCase(repository, hashProvider, tokenProvider);
  });

  it('deve retornar uma string de token em caso de sucesso', async () => {
    const user = createMockUser({ username: 'testuser' });
    (repository.findOneBy as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(true);

    const token = await useCase.execute({ username: 'testuser', password: 'Senha123!' });

    expect(typeof token).toBe('string');
    expect(token).toBe('mocked-jwt-token');
  });

  it('deve chamar tokenProvider.generate com UserOutputDTO (sem passwordHash)', async () => {
    const user = createMockUser();
    (repository.findOneBy as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(true);

    await useCase.execute({ username: 'testuser', password: 'Senha123!' });

    const payload = (tokenProvider.generate as any).mock.calls[0][0];
    expect(payload).toHaveProperty('id');
    expect(payload).toHaveProperty('username');
    expect(payload).toHaveProperty('nomeGlobal');
    expect(payload).toHaveProperty('role');
    expect(payload).toHaveProperty('createdAt');
    expect(payload.passwordHash).toBeUndefined();
  });

  it('deve lançar "Credenciais inválidas" se usuário não existir', async () => {
    (repository.findOneBy as any).mockResolvedValue(null);

    await expect(
      useCase.execute({ username: 'inexistente', password: 'Senha123!' })
    ).rejects.toThrow('Credenciais inválidas');
    expect(hashProvider.compare).not.toHaveBeenCalled();
  });

  it('deve lançar "Credenciais inválidas" se senha estiver errada', async () => {
    const user = createMockUser();
    (repository.findOneBy as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(false);

    await expect(
      useCase.execute({ username: 'testuser', password: 'Errada123!' })
    ).rejects.toThrow('Credenciais inválidas');
    expect(tokenProvider.generate).not.toHaveBeenCalled();
  });

  it('não deve revelar se o usuário existe ou não (mesma mensagem)', async () => {
    (repository.findOneBy as any).mockResolvedValue(null);
    let errorUserNotFound = '';
    try {
      await useCase.execute({ username: 'x', password: 'x' });
    } catch (e: any) {
      errorUserNotFound = e.message;
    }

    const user = createMockUser();
    (repository.findOneBy as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(false);
    let errorWrongPassword = '';
    try {
      await useCase.execute({ username: 'x', password: 'x' });
    } catch (e: any) {
      errorWrongPassword = e.message;
    }

    expect(errorUserNotFound).toBe(errorWrongPassword);
  });
});
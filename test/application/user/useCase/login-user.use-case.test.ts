// test/application/user/useCase/login-user.use-case.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { LoginUserUseCase } from '../../../../src/application/user/useCase/LoginUserUseCase.js';
import {
  createMockRepository,
  createMockUser,
} from '../mocks.js';
import { AuthenticationError, ValidationException } from '../../../../src/application/shared/errors.js';

// Mock atualizado para refletir a nova interface do Argon2HashProvider
const createMockArgon2Provider = () => ({
  hash: vi.fn().mockResolvedValue('argon2_hash'),
  compare: vi.fn().mockResolvedValue(true),
  compareAgainstDummy: vi.fn().mockResolvedValue(undefined),
});

describe('LoginUserUseCase', () => {
  let useCase: LoginUserUseCase;
  let userRepository: ReturnType<typeof createMockRepository>;
  let sessionRepository: ReturnType<typeof createMockRepository>;
  let hashProvider: ReturnType<typeof createMockArgon2Provider>;

  beforeEach(() => {
    userRepository = createMockRepository();
    sessionRepository = createMockRepository();
    hashProvider = createMockArgon2Provider();
    
    // ORDEM CORRETA: userRepository, sessionRepository, hashProvider
    useCase = new LoginUserUseCase(userRepository, sessionRepository, hashProvider as any);
  });

  it('deve retornar dados do usuário e sessionId em caso de sucesso', async () => {
    const user = createMockUser({ username: 'testuser' });
    (userRepository.findOneBy as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(true);
    (sessionRepository.save as any).mockResolvedValue(undefined);

    const result = await useCase.execute({ username: 'testuser', password: 'Senha123!' });

    expect(result.user.username).toBe('testuser');
    expect(result.sessionId).toBeDefined();
    expect(result.expiresAt).toBeInstanceOf(Date);
  });

  it('deve lançar AuthenticationError se usuário não existir (e pagar custo argon2)', async () => {
    (userRepository.findOneBy as any).mockResolvedValue(null);

    await expect(
      useCase.execute({ username: 'inexistente', password: 'Senha123!' })
    ).rejects.toThrow(AuthenticationError);
    
    // Com Argon2, chamamos compareAgainstDummy para gastar a mesma memória/tempo de CPU
    expect(hashProvider.compareAgainstDummy).toHaveBeenCalledWith('Senha123!');
  });

  it('DEVE REJEITAR username como objeto (operator injection)', async () => {
    await expect(
      useCase.execute({ username: { startsWith: 'a' } as any, password: 'Senha123!' })
    ).rejects.toThrow(ValidationException);
    expect(userRepository.findOneBy).not.toHaveBeenCalled();
  });
});
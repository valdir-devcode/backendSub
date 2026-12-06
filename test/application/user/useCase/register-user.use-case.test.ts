// test/application/user/useCase/register-user.use-case.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { RegisterUserUseCase } from '../../../../src/application/user/useCase/RegisterUserUseCase.js';
import {
  createMockRepository,
  createMockHashProvider,
} from '../mocks.js';
import { ValidationException, ConflictError } from '../../../../src/application/shared/errors.js';

describe('RegisterUserUseCase', () => {
  let useCase: RegisterUserUseCase;
  let userRepository: ReturnType<typeof createMockRepository>;
  let sessionRepository: ReturnType<typeof createMockRepository>;
  let hashProvider: ReturnType<typeof createMockHashProvider>;

  beforeEach(() => {
    userRepository = createMockRepository();
    sessionRepository = createMockRepository();
    hashProvider = createMockHashProvider();
    
    // ORDEM CORRETA: userRepository, sessionRepository, hashProvider
    useCase = new RegisterUserUseCase(userRepository, sessionRepository, hashProvider);
  });

  const validInput = {
    username: 'testuser',
    nomeGlobal: 'Test Name',
    password: 'Senha123!',
  };

  it('deve registrar um usuário com sucesso e criar sessão', async () => {
    (userRepository.findOneBy as any).mockResolvedValue(null);
    (hashProvider.hash as any).mockResolvedValue('hashed');
    (sessionRepository.save as any).mockResolvedValue(undefined);

    const result = await useCase.execute(validInput);

    expect(result.user.username).toBe('testuser');
    expect(result.sessionId).toBeDefined();
    expect(hashProvider.hash).toHaveBeenCalledWith('Senha123!');
    expect(userRepository.save).toHaveBeenCalledTimes(1);
    expect(sessionRepository.save).toHaveBeenCalledTimes(1);
  });

  it('deve lançar ConflictError se username já estiver em uso', async () => {
    (userRepository.findOneBy as any).mockResolvedValue({ id: 'existing' });
    await expect(useCase.execute(validInput)).rejects.toThrow(ConflictError);
    expect(userRepository.save).not.toHaveBeenCalled();
  });

  it('DEVE REJEITAR username como objeto (operator injection)', async () => {
    await expect(
      useCase.execute({ ...validInput, username: { startsWith: 'a' } as any })
    ).rejects.toThrow(ValidationException);
    expect(userRepository.findOneBy).not.toHaveBeenCalled();
  });
});
// tests/application/user/useCase/register-user.use-case.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { RegisterUserUseCase } from '../../../../src/application/user/useCase/register-user.use-case.js';
import {
  createMockRepository,
  createMockHashProvider,
} from '../mocks.js';

describe('RegisterUserUseCase', () => {
  let useCase: RegisterUserUseCase;
  let repository: ReturnType<typeof createMockRepository>;
  let hashProvider: ReturnType<typeof createMockHashProvider>;

  beforeEach(() => {
    repository = createMockRepository();
    hashProvider = createMockHashProvider();
    useCase = new RegisterUserUseCase(repository, hashProvider);
  });

  const validInput = {
    username: 'testuser',
    nomeGlobal: 'Test Name',
    password: 'Senha123!',
  };

  it('deve registrar um usuário com sucesso', async () => {
    (repository.findOneBy as any).mockResolvedValue(null);

    const result = await useCase.execute(validInput);

    expect(result.id).toBeDefined();
    expect(result.username).toBe('testuser');
    expect(result.nomeGlobal).toBe('Test Name');
    expect(result.role).toBe('USER');
    expect(result.createdAt).toBeInstanceOf(Date);
    expect(hashProvider.hash).toHaveBeenCalledWith('Senha123!');
    expect(repository.save).toHaveBeenCalledTimes(1);
  });

  it('não deve retornar passwordHash no output', async () => {
    (repository.findOneBy as any).mockResolvedValue(null);

    const result = await useCase.execute(validInput);

    expect((result as any).passwordHash).toBeUndefined();
  });

  it('deve lançar erro se username já estiver em uso', async () => {
    (repository.findOneBy as any).mockResolvedValue({ id: 'existing' });

    await expect(useCase.execute(validInput)).rejects.toThrow('Username já está em uso');
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('deve validar username antes de checar unicidade', async () => {
    await expect(
      useCase.execute({ ...validInput, username: 'AB' })
    ).rejects.toThrow();
    expect(repository.findOneBy).not.toHaveBeenCalled();
  });

  it('deve rejeitar username inválido', async () => {
    await expect(
      useCase.execute({ ...validInput, username: 'User' })
    ).rejects.toThrow('apenas letras minúsculas');

    await expect(
      useCase.execute({ ...validInput, username: 'ab' })
    ).rejects.toThrow('entre 3 e 15');
  });

  it('deve rejeitar senha inválida', async () => {
    await expect(
      useCase.execute({ ...validInput, password: 'fraca' })
    ).rejects.toThrow('no mínimo 8');

    await expect(
      useCase.execute({ ...validInput, password: 'semmai uscula1!' })
    ).rejects.toThrow();

    await expect(
      useCase.execute({ ...validInput, password: 'Senha<>12!' })
    ).rejects.toThrow('"<" ou ">"');
  });
});
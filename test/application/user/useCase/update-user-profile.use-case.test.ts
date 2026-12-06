// tests/application/user/useCase/update-user-profile.use-case.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { UpdateUserProfileUseCase } from '../../../../src/application/user/useCase/UpdateUserProfileUseCase.js';
import { createMockRepository, createMockHashProvider, createMockUser } from '../mocks.js';

describe('UpdateUserProfileUseCase', () => {
  let useCase: UpdateUserProfileUseCase;
  let repository: ReturnType<typeof createMockRepository>;
  let hashProvider: ReturnType<typeof createMockHashProvider>;

  beforeEach(() => {
    repository = createMockRepository();
    hashProvider = createMockHashProvider();
    useCase = new UpdateUserProfileUseCase(repository, hashProvider);
  });

  const baseInput = {
    userId: 'user-id',
    currentPassword: 'Atual123!',
  };

  it('deve atualizar apenas o nomeGlobal', async () => {
    const user = createMockUser();
    (repository.findById as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(true);

    const result = await useCase.execute({ ...baseInput, nomeGlobal: 'Novo Nome' });

    expect(result.nomeGlobal).toBe('Novo Nome');
    expect(hashProvider.hash).not.toHaveBeenCalled();
    expect(repository.save).toHaveBeenCalledTimes(1);
  });

it('deve atualizar apenas a senha', async () => {
  const user = createMockUser();
  (repository.findById as any).mockResolvedValue(user);
  (hashProvider.compare as any).mockResolvedValue(true);
  (hashProvider.hash as any).mockResolvedValue('newHashedPassword');

  const result = await useCase.execute({ ...baseInput, newPassword: 'Nova123!' });

  // Verifica que o hash foi gerado
  expect(hashProvider.hash).toHaveBeenCalledWith('Nova123!');
  // Verifica que o usuário foi salvo
  expect(repository.save).toHaveBeenCalledTimes(1);
  // Verifica que o output não contém passwordHash
  expect((result as any).passwordHash).toBeUndefined();
});


  it('deve validar nomeGlobal quando fornecido', async () => {
    const user = createMockUser();
    (repository.findById as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(true);

    await expect(
      useCase.execute({ ...baseInput, nomeGlobal: '' })
    ).rejects.toThrow('entre 1 e 30');
  });

  it('deve validar newPassword quando fornecida', async () => {
    const user = createMockUser();
    (repository.findById as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(true);

    await expect(
      useCase.execute({ ...baseInput, newPassword: 'Senha<>12!' })
    ).rejects.toThrow('"<" ou ">"');
  });


it('deve atualizar ambos quando fornecidos', async () => {
  const user = createMockUser();
  (repository.findById as any).mockResolvedValue(user);
  (hashProvider.compare as any).mockResolvedValue(true);
  (hashProvider.hash as any).mockResolvedValue('newHash');

  const result = await useCase.execute({
    ...baseInput,
    nomeGlobal: 'Novo Nome',
    newPassword: 'Nova123!',
  });

  expect(result.nomeGlobal).toBe('Novo Nome');
  expect(hashProvider.hash).toHaveBeenCalledWith('Nova123!');
  expect(repository.save).toHaveBeenCalledTimes(1);
  // Verifica que o output não contém passwordHash
  expect((result as any).passwordHash).toBeUndefined();
});

  it('deve lançar erro se usuário não existir', async () => {
    (repository.findById as any).mockResolvedValue(null);

    await expect(
      useCase.execute({ ...baseInput, nomeGlobal: 'X' })
    ).rejects.toThrow('Usuário não encontrado');
  });

  it('deve lançar erro se senha atual estiver errada', async () => {
    const user = createMockUser();
    (repository.findById as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(false);

    await expect(
      useCase.execute({ ...baseInput, nomeGlobal: 'X' })
    ).rejects.toThrow('Senha atual incorreta');
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('deve lançar erro se nenhum campo for fornecido', async () => {
    const user = createMockUser();
    (repository.findById as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(true);

    await expect(useCase.execute(baseInput)).rejects.toThrow('Nenhum campo para atualizar');
  });

// test/application/user/useCase/update-user-profile.use-case.test.ts
  it('deve validar nomeGlobal quando fornecido', async () => {
    const user = createMockUser();
    (repository.findById as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(true);

    await expect(
      useCase.execute({ ...baseInput, nomeGlobal: '' })
    ).rejects.toThrow('entre 1 e 30'); // <-- Alterado de 'Nome global é obrigatório'
  });

  it('deve validar newPassword quando fornecida', async () => {
    const user = createMockUser();
    (repository.findById as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(true);

    await expect(
      useCase.execute({ ...baseInput, newPassword: 'fraca' })
    ).rejects.toThrow('no mínimo 8');

    await expect(
      useCase.execute({ ...baseInput, newPassword: 'Senha<>12!' })
    ).rejects.toThrow('"<" ou ">"');
  });

  it('deve validar senha atual antes de validar os novos campos', async () => {
    const user = createMockUser();
    (repository.findById as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(false);

    await expect(
      useCase.execute({ ...baseInput, nomeGlobal: '', newPassword: 'x' })
    ).rejects.toThrow('Senha atual incorreta');
  });
});
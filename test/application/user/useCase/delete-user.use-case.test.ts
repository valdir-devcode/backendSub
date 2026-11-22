// tests/application/user/useCase/delete-user.use-case.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { DeleteUserUseCase } from '../../../../src/application/user/useCase/delete-user.use-case.js';
import { createMockRepository, createMockHashProvider, createMockUser } from '../mocks.js';

describe('DeleteUserUseCase', () => {
  let useCase: DeleteUserUseCase;
  let repository: ReturnType<typeof createMockRepository>;
  let hashProvider: ReturnType<typeof createMockHashProvider>;

  beforeEach(() => {
    repository = createMockRepository();
    hashProvider = createMockHashProvider();
    useCase = new DeleteUserUseCase(repository, hashProvider);
  });

  it('deve deletar o usuário quando a senha estiver correta', async () => {
    const user = createMockUser({ id: 'user-id' });
    (repository.findById as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(true);

    await useCase.execute({ userId: 'user-id', password: 'Senha123!' });

    expect(repository.delete).toHaveBeenCalledWith('user-id');
  });

  it('deve lançar erro se usuário não existir', async () => {
    (repository.findById as any).mockResolvedValue(null);

    await expect(
      useCase.execute({ userId: 'inexistente', password: 'Senha123!' })
    ).rejects.toThrow('Usuário não encontrado');
    expect(hashProvider.compare).not.toHaveBeenCalled();
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('deve lançar erro se senha estiver incorreta', async () => {
    const user = createMockUser();
    (repository.findById as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(false);

    await expect(
      useCase.execute({ userId: 'user-id', password: 'Errada123!' })
    ).rejects.toThrow('Senha incorreta');
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('deve chamar hashProvider.compare com a senha fornecida e o hash do usuário', async () => {
    const user = createMockUser({ passwordHash: 'hashDoBanco' });
    (repository.findById as any).mockResolvedValue(user);
    (hashProvider.compare as any).mockResolvedValue(true);

    await useCase.execute({ userId: 'user-id', password: 'MinhaSenha' });

    expect(hashProvider.compare).toHaveBeenCalledWith('MinhaSenha', 'hashDoBanco');
  });
});
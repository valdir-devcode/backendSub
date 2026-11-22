// tests/application/user/useCase/get-user-profile.use-case.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { GetUserProfileUseCase } from '../../../../src/application/user/useCase/get-user-profile.use-case.js';
import { createMockRepository, createMockUser } from '../mocks.js';

describe('GetUserProfileUseCase', () => {
  let useCase: GetUserProfileUseCase;
  let repository: ReturnType<typeof createMockRepository>;

  beforeEach(() => {
    repository = createMockRepository();
    useCase = new GetUserProfileUseCase(repository);
  });

  it('deve retornar UserOutputDTO com os dados do usuário', async () => {
    const user = createMockUser();
    (repository.findById as any).mockResolvedValue(user);

    const result = await useCase.execute(user.id);

    expect(result.id).toBe(user.id);
    expect(result.username).toBe(user.username);
    expect(result.nomeGlobal).toBe(user.nomeGlobal);
    expect(result.role).toBe(user.role);
    expect(result.createdAt).toBe(user.createdAt);
  });

  it('não deve retornar passwordHash no output', async () => {
    const user = createMockUser();
    (repository.findById as any).mockResolvedValue(user);

    const result = await useCase.execute(user.id);

    expect((result as any).passwordHash).toBeUndefined();
  });

  it('deve lançar erro se usuário não existir', async () => {
    (repository.findById as any).mockResolvedValue(null);

    await expect(useCase.execute('id-inexistente')).rejects.toThrow('Usuário não encontrado');
  });

  it('deve chamar findById com o userId correto', async () => {
    const user = createMockUser();
    (repository.findById as any).mockResolvedValue(user);

    await useCase.execute('abc-123');

    expect(repository.findById).toHaveBeenCalledWith('abc-123');
  });
});
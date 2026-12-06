import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SendMessageUseCase } from '../../../../src/application/message/useCase/SendMessageUseCase.js';
import { Message } from '../../../../src/domain/entities/Message.js';
import { User } from '../../../../src/domain/entities/User.js';

const createMockUser = (overrides: Partial<User> = {}) => ({
  id: 'user-123',
  username: 'hacker',
  nomeGlobal: 'Hacker',
  passwordHash: 'hash',
  role: 'USER' as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
} as unknown as User);

const createMockMessage = (overrides: Partial<Message> = {}, daysAgo: number = 0) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return {
    id: `msg-${daysAgo}`,
    content: 'old message',
    authorId: 'user-999',
    authorUsername: 'olduser',
    createdAt: date,
    ...overrides,
  } as unknown as Message;
};

describe('SendMessageUseCase (Destructive Tests)', () => {
  let useCase: SendMessageUseCase;
  let messageRepo: any;
  let userRepo: any;

  beforeEach(() => {
    messageRepo = {
      save: vi.fn(),
      findAll: vi.fn(),
      delete: vi.fn(),
    };
    userRepo = {
      findById: vi.fn(),
    };
    useCase = new SendMessageUseCase(messageRepo, userRepo);
  });

  it('DEVE BLOQUEAR se o authorId não existir no banco (Spoofing)', async () => {
    userRepo.findById.mockResolvedValue(null);

    await expect(
      useCase.execute({ content: 'Mensagem maliciosa' }, 'fake-id-inexistente')
    ).rejects.toThrow('Usuário não encontrado ou sessão inválida');

    expect(messageRepo.save).not.toHaveBeenCalled();
  });

  it('DEVE BLOQUEAR mensagem com exatamente 501 caracteres', async () => {
    userRepo.findById.mockResolvedValue(createMockUser());
    const longContent = 'A'.repeat(501);

    await expect(
      useCase.execute({ content: longContent }, 'user-123')
    ).rejects.toThrow('A mensagem não pode exceder 500 caracteres');
  });

  it('DEVE BLOQUEAR mensagem contendo apenas espaços em branco', async () => {
    userRepo.findById.mockResolvedValue(createMockUser());

    await expect(
      useCase.execute({ content: '   \n\t  ' }, 'user-123')
    ).rejects.toThrow('O conteúdo da mensagem é obrigatório');
  });

  it('DEVE APAGAR exatamente 1 mensagem antiga quando o limite de 200 é excedido', async () => {
    userRepo.findById.mockResolvedValue(createMockUser());
    
    // CORREÇÃO: Simula o estado do DB APÓS o save. 
    // Se o limite é 200 e acabamos de adicionar 1, o DB tem 201 mensagens.
    const existingMessages = Array.from({ length: 201 }, (_, i) => 
      createMockMessage({}, i) // i = dias atrás (0 é a nova, 200 é a mais antiga)
    );
    messageRepo.findAll.mockResolvedValue(existingMessages);

    await useCase.execute({ content: 'Nova mensagem' }, 'user-123');

    expect(messageRepo.save).toHaveBeenCalledTimes(1);
    // Deve ter chamado delete exatamente 1 vez (201 - 200 = 1)
    expect(messageRepo.delete).toHaveBeenCalledTimes(1);
    // A mensagem deletada deve ser a mais antiga (daysAgo = 200)
    expect(messageRepo.delete).toHaveBeenCalledWith('msg-200');
  });

  it('DEVE APAGAR em lote corretamente se o banco estiver com 251 mensagens (inconsistência)', async () => {
    userRepo.findById.mockResolvedValue(createMockUser());
    
    // CORREÇÃO: Simula o estado do DB APÓS o save com inconsistência (251 itens)
    const existingMessages = Array.from({ length: 251 }, (_, i) => 
      createMockMessage({}, i)
    );
    messageRepo.findAll.mockResolvedValue(existingMessages);

    await useCase.execute({ content: 'Nova mensagem' }, 'user-123');

    // 251 existentes. Precisa deletar 51 para ficar com 200.
    expect(messageRepo.delete).toHaveBeenCalledTimes(51);
  });

  it('NÃO DEVE QUEBRAR se o findAll retornar mensagens sem createdAt (fallback para 0)', async () => {
    userRepo.findById.mockResolvedValue(createMockUser());
    
    const corruptedMessages = [
      createMockMessage({}, 10),
      { id: 'corrupted', content: 'bad', authorId: 'x', authorUsername: 'y' } as any, // Sem createdAt
      createMockMessage({}, 5),
    ];
    messageRepo.findAll.mockResolvedValue(corruptedMessages);

    await expect(
      useCase.execute({ content: 'Mensagem segura' }, 'user-123')
    ).resolves.toHaveProperty('content', 'Mensagem segura');
  });

  it('DEVE PROPAGAR o erro se o save falhar, sem tentar limpar o histórico', async () => {
    userRepo.findById.mockResolvedValue(createMockUser());
    messageRepo.save.mockRejectedValue(new Error('DB Connection Lost'));

    await expect(
      useCase.execute({ content: 'Mensagem' }, 'user-123')
    ).rejects.toThrow('DB Connection Lost');

    expect(messageRepo.findAll).not.toHaveBeenCalled();
  });
});
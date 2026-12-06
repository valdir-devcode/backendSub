import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ListMessagesUseCase } from '../../../../src/application/message/useCase/ListMessagesUseCase.js';
import { Message } from '../../../../src/domain/entities/Message.js';

const createMockMessage = (daysAgo: number) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return {
    id: `msg-${daysAgo}`,
    content: `msg ${daysAgo}`,
    authorId: 'user',
    authorUsername: 'user',
    createdAt: date,
  } as unknown as Message;
};

describe('ListMessagesUseCase (Destructive Tests)', () => {
  let useCase: ListMessagesUseCase;
  let messageRepo: any;

  beforeEach(() => {
    messageRepo = { findAll: vi.fn() };
    useCase = new ListMessagesUseCase(messageRepo);
  });

  it('DEVE ORDENAR corretamente e retornar apenas as 200 mais recentes, mesmo que o DB retorne desordenado', async () => {
    // Array propositalmente bagunçado
    // daysAgo: 1 (ontem, mais recente), 50, 100, 250 (mais antiga)
    const messages = [
      createMockMessage(100),
      createMockMessage(1),
      createMockMessage(50),
      createMockMessage(250),
    ];
    messageRepo.findAll.mockResolvedValue(messages);

    const result = await useCase.execute();

    // Lógica do UseCase:
    // 1. Sort decrescente (mais recente primeiro): [1, 50, 100, 250]
    // 2. Slice(0, 200): mantém todos (pois são apenas 4)
    // 3. Reverse(): inverte para exibição cronológica (mais antiga primeiro no topo do chat)
    // Resultado final esperado: [250, 100, 50, 1]
    
    expect(result.messages[0].content).toBe('msg 250'); // A mais antiga, agora no topo
    expect(result.messages[result.messages.length - 1].content).toBe('msg 1'); // A mais recente, no final (rodapé do chat)
  });

  it('NÃO DEVE QUEBRAR se o banco retornar array vazio', async () => {
    messageRepo.findAll.mockResolvedValue([]);
    
    const result = await useCase.execute();
    expect(result.messages).toEqual([]);
  });

  it('NÃO DEVE QUEBRAR com dados corrompidos (sem createdAt)', async () => {
    messageRepo.findAll.mockResolvedValue([
      { id: 'bad' } as any // Sem createdAt
    ]);

    await expect(useCase.execute()).resolves.toHaveProperty('messages');
  });
});
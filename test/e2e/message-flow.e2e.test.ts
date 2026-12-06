// test/e2e/message-flow.e2e.test.ts
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module.js';
import { PrismaService } from '../../src/infra/prisma/PrismaService.js';
import { TokenProvider } from '../../src/domain/services/TokenProvider.js';

// 1. Defina a interface exata do seu Mock para manter a tipagem estrita
interface MockPrismaService {
  $connect: () => Promise<void>;
  $disconnect: () => Promise<void>;
  user: {
    findUnique: ReturnType<typeof vi.fn>;
  };
  message: {
    upsert: ReturnType<typeof vi.fn>;
    findMany: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
}

describe('Message Flow E2E (Destructive & Security Tests)', () => {
  let app: INestApplication;
  // 2. Use a interface do Mock em vez do PrismaService original
  let prisma: MockPrismaService;
  let mockMessages: any[] = [];

  const mockUser = {
    id: 'user-123',
    username: 'legituser',
    nomeGlobal: 'Legit User',
    role: 'USER',
    passwordHash: 'hash',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeAll(async () => {
    const mockPrismaInstance: MockPrismaService = {
      $connect: () => Promise.resolve(),
      $disconnect: () => Promise.resolve(),
      user: {
        findUnique: vi.fn(({ where }) => 
          Promise.resolve(where.id === mockUser.id || where.username === mockUser.username ? mockUser : null)
        ),
      },
      message: {
        upsert: vi.fn(({ where, update, create }) => {
          const idx = mockMessages.findIndex((m) => m.id === where.id);
          if (idx >= 0) {
            mockMessages[idx] = { ...mockMessages[idx], ...update };
            return Promise.resolve(mockMessages[idx]);
            }
          const newMsg = { ...create, createdAt: new Date() };
          mockMessages.push(newMsg);
          return Promise.resolve(newMsg);
        }),
        findMany: vi.fn(() => Promise.resolve(mockMessages)),
        delete: vi.fn(({ where }) => {
          mockMessages = mockMessages.filter((m) => m.id !== where.id);
          return Promise.resolve({ id: where.id });
        }),
      },
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaInstance)
      .overrideProvider(TokenProvider)
      .useValue({
        verify: vi.fn().mockResolvedValue({
          id: mockUser.id,
          username: mockUser.username,
          role: mockUser.role,
        }),
        generate: vi.fn().mockResolvedValue('valid-token'),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    
    // 3. Faça o cast seguro para a interface do Mock
    prisma = app.get(PrismaService) as unknown as MockPrismaService;
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    mockMessages = [];
    vi.clearAllMocks();
  });

  it('DEVE BLOQUEAR (401) tentativa de enviar mensagem sem token JWT', async () => {
    const res = await request(app.getHttpServer())
      .post('/messages')
      .send({ content: 'Mensagem sem token' });

    expect(res.status).toBe(401);
    expect(prisma.message.upsert).not.toHaveBeenCalled();
  });

  it('DEVE IGNORAR SPOOFING: O username salvo deve ser o do token, não o do body', async () => {
    const res = await request(app.getHttpServer())
      .post('/messages')
      .set('Authorization', `Bearer valid-token`)
      .send({ 
        content: 'Tentando me passar por admin',
        authorUsername: 'hacker_supremo',
        authorId: 'admin-999'
      });

    expect(res.status).toBe(201);
    
    expect(prisma.message.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({
          content: 'Tentando me passar por admin',
          authorId: 'user-123',
          authorUsername: 'legituser',
        }),
      })
    );
  });

  it('DEVE ACEITAR mensagem com exatamente 500 caracteres', async () => {
    const res = await request(app.getHttpServer())
      .post('/messages')
      .set('Authorization', `Bearer valid-token`)
      .send({ content: 'A'.repeat(500) });

    expect(res.status).toBe(201);
    expect(res.body.content.length).toBe(500);
  });

  it('DEVE REJEITAR (400) mensagem com 501 caracteres', async () => {
    const res = await request(app.getHttpServer())
      .post('/messages')
      .set('Authorization', `Bearer valid-token`)
      .send({ content: 'A'.repeat(501) });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('500 caracteres');
    expect(prisma.message.upsert).not.toHaveBeenCalled();
  });

  it('DEVE REJEITAR (400) mensagem vazia ou apenas com espaços', async () => {
    const payloads = ['', '   ', '\n\t '];
    
    for (const content of payloads) {
      const res = await request(app.getHttpServer())
        .post('/messages')
        .set('Authorization', `Bearer valid-token`)
        .send({ content });
      
      expect(res.status).toBe(400);
      expect(res.body.message).toContain('obrigatório');
    }
    expect(prisma.message.upsert).not.toHaveBeenCalled();
  });

  it('DEVE APAGAR AUTOMATICAMENTE as mensagens mais antigas ao exceder 200', async () => {
    const now = Date.now();
    for (let i = 0; i < 200; i++) {
      mockMessages.push({
        id: `old-msg-${i}`,
        content: `Mensagem antiga ${i}`,
        authorId: 'user-999',
        authorUsername: 'olduser',
        createdAt: new Date(now - (200 - i) * 1000),
      });
    }

    const res = await request(app.getHttpServer())
      .post('/messages')
      .set('Authorization', `Bearer valid-token`)
      .send({ content: 'A gota d\'água' });

    expect(res.status).toBe(201);
    expect(prisma.message.findMany).toHaveBeenCalled();
    expect(prisma.message.delete).toHaveBeenCalledTimes(1);
    expect(prisma.message.delete).toHaveBeenCalledWith({ where: { id: 'old-msg-0' } });
    expect(mockMessages.length).toBe(200);
    
    const oldestRemaining = mockMessages.reduce((prev, curr) => 
      prev.createdAt < curr.createdAt ? prev : curr
    );
    expect(oldestRemaining.id).toBe('old-msg-1');
  });

  it('DEVE SE RECUPERAR de um estado inconsistente do banco (ex: 250 mensagens)', async () => {
    for (let i = 0; i < 250; i++) {
      mockMessages.push({
        id: `leak-msg-${i}`,
        content: 'leak',
        authorId: 'x',
        authorUsername: 'x',
        createdAt: new Date(Date.now() - i * 1000),
      });
    }

    const res = await request(app.getHttpServer())
      .post('/messages')
      .set('Authorization', `Bearer valid-token`)
      .send({ content: 'Corrigindo o banco' });

    expect(res.status).toBe(201);
    expect(prisma.message.delete).toHaveBeenCalledTimes(51);
    expect(mockMessages.length).toBe(200);
  });

  it('DEVE RETORNAR as mensagens em ordem cronológica (mais antigas primeiro) para leitura anônima', async () => {
    mockMessages.push(
      { id: 'm3', content: '3', authorUsername: 'u', createdAt: new Date(Date.now() - 1000) },
      { id: 'm1', content: '1', authorUsername: 'u', createdAt: new Date(Date.now() - 3000) },
      { id: 'm2', content: '2', authorUsername: 'u', createdAt: new Date(Date.now() - 2000) }
    );

    const res = await request(app.getHttpServer()).get('/messages');

    expect(res.status).toBe(200);
    expect(res.body.messages).toHaveLength(3);
    expect(res.body.messages[0].content).toBe('1');
    expect(res.body.messages[1].content).toBe('2');
    expect(res.body.messages[2].content).toBe('3');
  });
});
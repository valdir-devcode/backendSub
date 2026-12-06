// test/e2e/user-flow.e2e.test.ts
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import crypto from 'crypto';
import { AppModule } from '../../src/app.module.js';
import { PrismaService } from '../../src/infra/prisma/PrismaService.js';
import { HashProvider } from '../../src/domain/services/HashProvider.js';

describe('User Flow E2E (Session & Cookies)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  // Adicionamos os métodos da entidade User ao mock para que o UseCase consiga chamá-los
  const mockUser = {
    id: 'user-123',
    username: 'testuser',
    nomeGlobal: 'Test User',
    role: 'USER',
    passwordHash: 'hashed-password',
    createdAt: new Date(),
    updatedAt: new Date(),
    changeNomeGlobal: function (this: any, nomeGlobal: string) {
      this.nomeGlobal = nomeGlobal;
      this.updatedAt = new Date();
    },
    changePassword: function (this: any, passwordHash: string) {
      this.passwordHash = passwordHash;
      this.updatedAt = new Date();
    },
  };

  beforeAll(async () => {
    // Calculamos o hash exato que o SessionGuard vai gerar para 'valid-session-id'
    const validSessionHash = crypto.createHash('sha256').update('valid-session-id').digest('hex');

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        $connect: () => Promise.resolve(),
        $disconnect: () => Promise.resolve(),
        user: {
          findUnique: vi.fn(({ where }) => {
            if (where.username === mockUser.username || where.id === mockUser.id) return Promise.resolve(mockUser);
            return Promise.resolve(null);
          }),
          findFirst: vi.fn(({ where }) => {
            if (where.username === mockUser.username || where.id === mockUser.id) return Promise.resolve(mockUser);
            return Promise.resolve(null);
          }),
          findById: vi.fn((id: string) => {
            if (id === mockUser.id) return Promise.resolve(mockUser);
            return Promise.resolve(null);
          }),
          upsert: vi.fn().mockResolvedValue(mockUser),
          update: vi.fn().mockResolvedValue(mockUser),
          delete: vi.fn().mockResolvedValue(mockUser),
        },
        session: {
          findUnique: vi.fn(({ where }) => {
            // CORREÇÃO: Só aceita o hash exato de 'valid-session-id'
            if (where.idHash === validSessionHash) {
              return Promise.resolve({
                idHash: where.idHash,
                userId: mockUser.id,
                createdAt: new Date(),
                expiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000),
              });
            }
            return Promise.resolve(null);
          }),
          upsert: vi.fn().mockResolvedValue({}),
          delete: vi.fn().mockResolvedValue({}),
          deleteMany: vi.fn().mockResolvedValue({}),
        },
      })
      .overrideProvider(HashProvider)
      .useValue({
        hash: vi.fn().mockResolvedValue('hashed-password'),
        compare: vi.fn().mockResolvedValue(true),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    const cookieParser = (await import('cookie-parser')).default;
    app.use(cookieParser());
    await app.init();

    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('DEVE registrar usuário e retornar cookie de sessão com flags de segurança', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ username: 'newuser', password: 'Senha123!', nomeGlobal: 'New User' });

    expect(res.status).toBe(201);
    expect(res.body.username).toBe('newuser');
    expect(res.body.passwordHash).toBeUndefined();
    
    const cookies = res.headers['set-cookie'] as unknown as string[];
    const sessionCookie = cookies?.find((c: string) => c.startsWith('session='));
    
    expect(sessionCookie).toBeDefined();
    expect(sessionCookie).toContain('HttpOnly');
    expect(sessionCookie).toContain('SameSite=Strict');
    expect(sessionCookie).toContain('Path=/');
  });

  it('DEVE fazer login e retornar cookie de sessão', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: 'testuser', password: 'Senha123!' });

    expect(res.status).toBe(200);
    expect(res.body.username).toBe('testuser');
    
    const cookies = res.headers['set-cookie'] as unknown as string[];
    const sessionCookie = cookies?.find((c: string) => c.startsWith('session='));
    expect(sessionCookie).toBeDefined();
  });

  it('DEVE acessar perfil com cookie de sessão válido', async () => {
    const validCookie = 'session=valid-session-id'; 

    const res = await request(app.getHttpServer())
      .get('/users/me')
      .set('Cookie', validCookie);

    expect(res.status).toBe(200);
    expect(res.body.username).toBe('testuser');
    expect(res.body.passwordHash).toBeUndefined();
  });

  it('DEVE REJEITAR (401) acesso ao perfil sem cookie', async () => {
    const res = await request(app.getHttpServer()).get('/users/me');
    expect(res.status).toBe(401);
    expect(res.body.message).toContain('Sessão não fornecida');
  });

  it('DEVE REJEITAR (401) acesso ao perfil com cookie inválido', async () => {
    const res = await request(app.getHttpServer())
      .get('/users/me')
      .set('Cookie', 'session=invalid-session-id');

    expect(res.status).toBe(401);
    expect(res.body.message).toContain('Sessão inválida');
  });

  it('DEVE atualizar perfil com cookie válido', async () => {
    const validCookie = 'session=valid-session-id';

    const res = await request(app.getHttpServer())
      .patch('/users/me')
      .set('Cookie', validCookie)
      .send({ nomeGlobal: 'Updated Name' });

    expect(res.status).toBe(200);
    expect(res.body.nomeGlobal).toBe('Updated Name');
  });
});
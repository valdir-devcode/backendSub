// test/infra/providers/jwt-token.provider.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { JwtService } from '@nestjs/jwt';
import { JwtTokenProvider } from '../../../src/infra/providers/JwtTokenProvider.js';

describe('JwtTokenProvider', () => {
  let provider: JwtTokenProvider;
  let jwtService: JwtService;
  const testSecret = 'test-secret-key-for-unit-tests-only';

  beforeEach(() => {
    jwtService = new JwtService({ secret: testSecret });
    provider = new JwtTokenProvider(jwtService);
  });

  describe('generate()', () => {
    it('deve retornar uma string de token', async () => {
      const payload = { id: '123', username: 'testuser' };
      const token = await provider.generate(payload);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
    });

    it('deve gerar token com formato JWT válido (3 partes separadas por ponto)', async () => {
      const payload = { id: '123' };
      const token = await provider.generate(payload);
      const parts = token.split('.');

      expect(parts.length).toBe(3);
      expect(parts[0].length).toBeGreaterThan(0); // header
      expect(parts[1].length).toBeGreaterThan(0); // payload
      expect(parts[2].length).toBeGreaterThan(0); // signature
    });

    it('deve aceitar qualquer objeto como payload', async () => {
      const payload = {
        id: '123',
        username: 'testuser',
        nomeGlobal: 'Test Name',
        role: 'USER',
        createdAt: new Date(),
      };

      const token = await provider.generate(payload);
      expect(token).toBeDefined();
    });

    it('deve gerar tokens diferentes para payloads diferentes', async () => {
      const token1 = await provider.generate({ id: '1' });
      const token2 = await provider.generate({ id: '2' });

      expect(token1).not.toBe(token2);
    });
  });

  describe('verify()', () => {
    it('deve decodificar e retornar o payload de um token válido', async () => {
      const originalPayload = { id: '123', username: 'testuser', role: 'USER' };
      const token = await provider.generate(originalPayload);
      const decoded = await provider.verify<typeof originalPayload>(token);

      expect(decoded.id).toBe('123');
      expect(decoded.username).toBe('testuser');
      expect(decoded.role).toBe('USER');
    });

    it('deve preservar tipos de dados no payload', async () => {
      const originalPayload = {
        id: '123',
        count: 42,
        active: true,
        createdAt: new Date('2024-01-01').toISOString(),
      };

      const token = await provider.generate(originalPayload);
      const decoded = await provider.verify<typeof originalPayload>(token);

      expect(decoded.id).toBe('123');
      expect(decoded.count).toBe(42);
      expect(decoded.active).toBe(true);
      expect(decoded.createdAt).toBe(originalPayload.createdAt);
    });

    it('deve lançar erro ao verificar token inválido', async () => {
      await expect(provider.verify('token-invalido')).rejects.toThrow();
    });

    it('deve lançar erro ao verificar token vazio', async () => {
      await expect(provider.verify('')).rejects.toThrow();
    });

    it('deve lançar erro ao verificar token com assinatura inválida', async () => {
      // Cria um token com secret diferente
      const otherJwtService = new JwtService({ secret: 'outra-secret' });
      const token = await otherJwtService.signAsync({ id: '123' });

      await expect(provider.verify(token)).rejects.toThrow();
    });

    it('deve lançar erro ao verificar token expirado', async () => {
      // Cria um token já expirado
      const expiredToken = jwtService.sign(
        { id: '123' },
        { expiresIn: '0s' }
      );

      // Aguarda um pouco para garantir expiração
      await new Promise(resolve => setTimeout(resolve, 10));

      await expect(provider.verify(expiredToken)).rejects.toThrow();
    });
  });

  describe('integração generate() + verify()', () => {
    it('deve gerar e verificar um token com UserOutputDTO', async () => {
      const userOutput = {
        id: 'user-123',
        username: 'testuser',
        nomeGlobal: 'Test Name',
        role: 'USER' as const,
        createdAt: new Date('2024-01-01'),
      };

      const token = await provider.generate(userOutput);
      const decoded = await provider.verify<typeof userOutput>(token);

      expect(decoded.id).toBe(userOutput.id);
      expect(decoded.username).toBe(userOutput.username);
      expect(decoded.nomeGlobal).toBe(userOutput.nomeGlobal);
      expect(decoded.role).toBe(userOutput.role);
    });

    it('não deve conter passwordHash no payload', async () => {
      const payload = {
        id: '123',
        username: 'testuser',
        nomeGlobal: 'Test Name',
        role: 'USER',
        createdAt: new Date(),
        // passwordHash não está aqui
      };

      const token = await provider.generate(payload);
      const decoded = await provider.verify<typeof payload>(token);

      expect((decoded as any).passwordHash).toBeUndefined();
    });
  });
});
// test/infra/nest/crypto.module.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { CryptoModule } from '../../../src/infra/nest/CryptoModule.js';
import { HashProvider } from '../../../src/domain/services/HashProvider.js';
import { TokenProvider } from '../../../src/domain/services/TokenProvider.js';

describe('CryptoModule', () => {
  let module: TestingModule;

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'test-secret';
    process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '1h';

    module = await Test.createTestingModule({
      imports: [CryptoModule],
    }).compile();
  });

  it('deve resolver HashProvider', () => {
    const provider = module.get(HashProvider);
    expect(provider).toBeDefined();
  });

  it('deve resolver TokenProvider', () => {
    const provider = module.get(TokenProvider);
    expect(provider).toBeDefined();
  });

  it('HashProvider deve hashear e comparar', async () => {
    const provider = module.get(HashProvider);
    const hash = await provider.hash('Teste123!');
    const isValid = await provider.compare('Teste123!', hash);
    expect(isValid).toBe(true);
  });

  it('TokenProvider deve gerar e verificar token', async () => {
    const provider = module.get(TokenProvider);
    const token = await provider.generate({ id: '123', username: 'test' });
    const decoded = await provider.verify<{ id: string }>(token);
    expect(decoded.id).toBe('123');
  });
});
// test/infra/providers/argon2-hash.provider.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import { Argon2HashProvider } from '../../../src/infra/providers/Argon2HashProvider.js';

describe('Argon2HashProvider', () => {
  let provider: Argon2HashProvider;

  beforeAll(async () => {
    provider = new Argon2HashProvider();
    await provider.onModuleInit(); // Simula o boot do Nest
  });

  it('hash() deve retornar uma string hasheada', async () => {
    const hash = await provider.hash('Senha123!');
    expect(hash).toBeDefined();
    expect(typeof hash).toBe('string');
    expect(hash.startsWith('$argon2id$')).toBe(true); // Argon2id prefix
  });

  it('compare() deve retornar true para senha correta', async () => {
    const hash = await provider.hash('Senha123!');
    const isValid = await provider.compare('Senha123!', hash);
    expect(isValid).toBe(true);
  });

  it('compare() deve retornar false para senha errada', async () => {
    const hash = await provider.hash('Senha123!');
    const isValid = await provider.compare('Errada123!', hash);
    expect(isValid).toBe(false);
  });

  it('compareAgainstDummy() deve executar sem erro (Timing Attack)', async () => {
    // Apenas garante que o método roda e gasta tempo/memória sem lançar exceção
    await expect(provider.compareAgainstDummy('QualquerSenha')).resolves.toBeUndefined();
  });
});
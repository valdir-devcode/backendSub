// tests/application/user/mocks.ts
import { vi } from 'vitest';
import { Repository } from '../../../src/domain/repository/Repository.js';
import { HashProvider } from '../../../src/domain/services/HashProvider.js';
import { TokenProvider } from '../../../src/domain/services/TokenProvider.js';
import { User } from '../../../src/domain/entities/User.js';

export const createMockUser = (overrides: Partial<User> = {}): User => {
  const base = User.create('testuser', 'Test Name', 'hashedPassword');
  return Object.assign(base, overrides);
};

export const createMockRepository = () => ({
  save: vi.fn().mockResolvedValue(undefined),
  findById: vi.fn(),
  findOneBy: vi.fn(),
  findBy: vi.fn(),
  countBy: vi.fn(),
  delete: vi.fn().mockResolvedValue(undefined),
  findAll: vi.fn(),
}) as unknown as Repository<User>;

export const createMockHashProvider = () => ({
  hash: vi.fn().mockResolvedValue('hashedPassword'),
  compare: vi.fn().mockResolvedValue(true),
}) as unknown as HashProvider;

export const createMockTokenProvider = () => ({
  generate: vi.fn().mockResolvedValue('mocked-jwt-token'),
  verify: vi.fn(),
}) as unknown as TokenProvider;
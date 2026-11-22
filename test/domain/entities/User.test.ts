// tests/domain/entities/User.test.ts
import { describe, it, expect } from 'vitest';
import { User } from '../../../src/domain/entities/User.js';

describe('User Entity', () => {
  describe('create()', () => {
    it('deve criar um usuário com role USER por padrão', () => {
      const user = User.create('testuser', 'Test Name', 'hashedPassword123');

      expect(user.id).toBeDefined();
      expect(user.username).toBe('testuser');
      expect(user.nomeGlobal).toBe('Test Name');
      expect(user.passwordHash).toBe('hashedPassword123');
      expect(user.role).toBe('USER');
      expect(user.createdAt).toBeInstanceOf(Date);
      expect(user.updatedAt).toBeInstanceOf(Date);
    });

    it('deve gerar um id único para cada usuário', () => {
      const user1 = User.create('user1', 'Name 1', 'hash1');
      const user2 = User.create('user2', 'Name 2', 'hash2');

      expect(user1.id).not.toBe(user2.id);
    });

    it('deve definir createdAt e updatedAt como o mesmo valor na criação', () => {
      const user = User.create('testuser', 'Test Name', 'hashedPassword');

      expect(user.createdAt.getTime()).toBe(user.updatedAt.getTime());
    });
  });

  describe('reconstitute()', () => {
    it('deve reconstituir um usuário com os dados fornecidos', () => {
      const id = 'custom-id-123';
      const createdAt = new Date('2024-01-01');
      const updatedAt = new Date('2024-01-02');

      const user = User.reconstitute(
        id,
        'testuser',
        'Test Name',
        'hashedPassword',
        'ADMIN',
        createdAt,
        updatedAt
      );

      expect(user.id).toBe(id);
      expect(user.username).toBe('testuser');
      expect(user.nomeGlobal).toBe('Test Name');
      expect(user.passwordHash).toBe('hashedPassword');
      expect(user.role).toBe('ADMIN');
      expect(user.createdAt).toBe(createdAt);
      expect(user.updatedAt).toBe(updatedAt);
    });
  });

  describe('changeNomeGlobal()', () => {
    it('deve alterar o nomeGlobal', () => {
      const user = User.create('testuser', 'Old Name', 'hashedPassword');
      const oldUpdatedAt = user.updatedAt;

      user.changeNomeGlobal('New Name');

      expect(user.nomeGlobal).toBe('New Name');
      expect(user.updatedAt.getTime()).toBeGreaterThanOrEqual(oldUpdatedAt.getTime());
    });
  });

  describe('changePassword()', () => {
    it('deve alterar o passwordHash', () => {
      const user = User.create('testuser', 'Test Name', 'oldHash');
      const oldUpdatedAt = user.updatedAt;

      user.changePassword('newHash');

      expect(user.passwordHash).toBe('newHash');
      expect(user.updatedAt.getTime()).toBeGreaterThanOrEqual(oldUpdatedAt.getTime());
    });
  });

  describe('promoteToAdmin()', () => {
    it('deve promover um usuário USER para ADMIN', () => {
      const user = User.create('testuser', 'Test Name', 'hashedPassword');
      expect(user.role).toBe('USER');

      user.promoteToAdmin();

      expect(user.role).toBe('ADMIN');
    });

    it('deve manter ADMIN se já for ADMIN', () => {
      const user = User.reconstitute(
        'id',
        'testuser',
        'Test Name',
        'hashedPassword',
        'ADMIN',
        new Date(),
        new Date()
      );

      user.promoteToAdmin();

      expect(user.role).toBe('ADMIN');
    });
  });

  describe('demoteToUser()', () => {
    it('deve rebaixar um usuário ADMIN para USER', () => {
      const user = User.reconstitute(
        'id',
        'testuser',
        'Test Name',
        'hashedPassword',
        'ADMIN',
        new Date(),
        new Date()
      );
      expect(user.role).toBe('ADMIN');

      user.demoteToUser();

      expect(user.role).toBe('USER');
    });

    it('deve manter USER se já for USER', () => {
      const user = User.create('testuser', 'Test Name', 'hashedPassword');

      user.demoteToUser();

      expect(user.role).toBe('USER');
    });
  });
});
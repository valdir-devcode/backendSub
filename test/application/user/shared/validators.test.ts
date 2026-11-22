// tests/application/user/shared/validators.test.ts
import { describe, it, expect } from 'vitest';
import { UserValidators } from '../../../../src/application/user/shared/validators.js';

describe('UserValidators', () => {
  describe('validateUsername', () => {
    it('deve aceitar usernames válidos', () => {
      expect(() => UserValidators.validateUsername('abc')).not.toThrow();
      expect(() => UserValidators.validateUsername('user.name')).not.toThrow();
      expect(() => UserValidators.validateUsername('user_name')).not.toThrow();
      expect(() => UserValidators.validateUsername('user-name')).not.toThrow();
      expect(() => UserValidators.validateUsername('user123')).not.toThrow();
      expect(() => UserValidators.validateUsername('a'.repeat(15))).not.toThrow();
    });

    it('deve rejeitar username vazio ou não-string', () => {
      expect(() => UserValidators.validateUsername('')).toThrow('Username é obrigatório');
      expect(() => UserValidators.validateUsername(null as any)).toThrow('Username é obrigatório');
    });

    it('deve rejeitar username com menos de 3 caracteres', () => {
      expect(() => UserValidators.validateUsername('ab')).toThrow('entre 3 e 15');
    });

    it('deve rejeitar username com mais de 15 caracteres', () => {
      expect(() => UserValidators.validateUsername('a'.repeat(16))).toThrow('entre 3 e 15');
    });

    it('deve rejeitar username com letras maiúsculas', () => {
      expect(() => UserValidators.validateUsername('UserName')).toThrow('apenas letras minúsculas');
    });

    it('deve rejeitar username com acentos', () => {
      expect(() => UserValidators.validateUsername('usuário')).toThrow('apenas letras minúsculas');
    });

    it('deve rejeitar username com símbolos inválidos', () => {
      expect(() => UserValidators.validateUsername('user@name')).toThrow('apenas letras minúsculas');
      expect(() => UserValidators.validateUsername('user name')).toThrow('apenas letras minúsculas');
      expect(() => UserValidators.validateUsername('user+name')).toThrow('apenas letras minúsculas');
    });
  });

  describe('validatePassword', () => {
    it('deve aceitar senhas válidas', () => {
      expect(() => UserValidators.validatePassword('Senha123!')).not.toThrow();
      expect(() => UserValidators.validatePassword('Abcdef1@')).not.toThrow();
      expect(() => UserValidators.validatePassword('Test#99X')).not.toThrow();
    });

    it('deve rejeitar senha vazia ou não-string', () => {
      expect(() => UserValidators.validatePassword('')).toThrow('Senha é obrigatória');
      expect(() => UserValidators.validatePassword(null as any)).toThrow('Senha é obrigatória');
    });

    it('deve rejeitar senha com menos de 8 caracteres', () => {
      expect(() => UserValidators.validatePassword('Aa1!')).toThrow('no mínimo 8');
    });

    it('deve rejeitar senha sem letra maiúscula', () => {
      expect(() => UserValidators.validatePassword('senha123!')).toThrow('letra maiúscula');
    });

    it('deve rejeitar senha sem número', () => {
      expect(() => UserValidators.validatePassword('SenhaABC!')).toThrow('um número');
    });

    it('deve rejeitar senha sem símbolo', () => {
      expect(() => UserValidators.validatePassword('Senha1234')).toThrow('um símbolo');
    });

    it('deve rejeitar senha com "<"', () => {
      expect(() => UserValidators.validatePassword('Senha<123!')).toThrow('"<" ou ">"');
    });

    it('deve rejeitar senha com ">"', () => {
      expect(() => UserValidators.validatePassword('Senha>123!')).toThrow('"<" ou ">"');
    });
  });

  describe('validateNomeGlobal', () => {
    it('deve aceitar nomes globais válidos', () => {
      expect(() => UserValidators.validateNomeGlobal('A')).not.toThrow();
      expect(() => UserValidators.validateNomeGlobal('João Silva')).not.toThrow();
      expect(() => UserValidators.validateNomeGlobal('A'.repeat(30))).not.toThrow();
    });

    it('deve rejeitar nome global vazio ou não-string', () => {
      expect(() => UserValidators.validateNomeGlobal('')).toThrow('Nome global é obrigatório');
      expect(() => UserValidators.validateNomeGlobal(null as any)).toThrow('Nome global é obrigatório');
    });

    it('deve rejeitar nome global com mais de 30 caracteres', () => {
      expect(() => UserValidators.validateNomeGlobal('A'.repeat(31))).toThrow('entre 1 e 30');
    });
  });
});
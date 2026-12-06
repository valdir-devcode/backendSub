import { describe, it, expect } from 'vitest';
import { UserValidators } from '../../../../src/application/user/shared/UserValidators.js';
import { ValidationException } from '../../../../src/application/shared/errors.js';

describe('UserValidators', () => {
  describe('validateUsername', () => {
    it('deve aceitar usernames válidos', () => {
      expect(() => UserValidators.validateUsername('user123')).not.toThrow();
    });

    it('deve rejeitar username vazio ou não-string', () => {
      expect(() => UserValidators.validateUsername(null as any)).toThrow('Username é obrigatório');
      expect(() => UserValidators.validateUsername(123 as any)).toThrow('Username é obrigatório');
      expect(() => UserValidators.validateUsername('')).toThrow('entre 3 e 15');
    });

    it('deve rejeitar username com menos de 3 ou mais de 15 caracteres', () => {
      expect(() => UserValidators.validateUsername('ab')).toThrow('entre 3 e 15');
      expect(() => UserValidators.validateUsername('a'.repeat(16))).toThrow('entre 3 e 15');
    });

    it('deve rejeitar username com letras maiúsculas, acentos ou símbolos inválidos', () => {
      expect(() => UserValidators.validateUsername('UserName')).toThrow('apenas letras minúsculas');
      expect(() => UserValidators.validateUsername('usuário')).toThrow('apenas letras minúsculas');
      expect(() => UserValidators.validateUsername('user@name')).toThrow('apenas letras minúsculas');
    });
  });

  describe('validatePassword', () => {
    it('deve aceitar senhas válidas', () => {
      expect(() => UserValidators.validatePassword('Senha123!')).not.toThrow();
    });

    it('deve rejeitar senha vazia ou não-string', () => {
      expect(() => UserValidators.validatePassword(null as any)).toThrow('Senha é obrigatório');
      expect(() => UserValidators.validatePassword(123 as any)).toThrow('Senha é obrigatório');
      expect(() => UserValidators.validatePassword('')).toThrow('no mínimo 8');
    });

    it('deve rejeitar senha sem letra maiúscula, número ou símbolo', () => {
      expect(() => UserValidators.validatePassword('senha123!')).toThrow('maiúscula');
      expect(() => UserValidators.validatePassword('SenhaABC!')).toThrow('número');
      expect(() => UserValidators.validatePassword('Senha1234')).toThrow('símbolo');
    });

    it('deve rejeitar senha com "<" ou ">"', () => {
      expect(() => UserValidators.validatePassword('Senha<123!')).toThrow('"<" ou ">"');
      expect(() => UserValidators.validatePassword('Senha>123!')).toThrow('"<" ou ">"');
    });
  });

  describe('validateNomeGlobal', () => {
    it('deve aceitar nomes globais válidos', () => {
      expect(() => UserValidators.validateNomeGlobal('João Silva')).not.toThrow();
    });

    it('deve rejeitar nome global vazio ou não-string', () => {
      expect(() => UserValidators.validateNomeGlobal(null as any)).toThrow('Nome global é obrigatório');
      expect(() => UserValidators.validateNomeGlobal('')).toThrow('entre 1 e 30');
    });

    it('deve rejeitar nome global com mais de 30 caracteres', () => {
      expect(() => UserValidators.validateNomeGlobal('A'.repeat(31))).toThrow('entre 1 e 30');
    });
  });
});
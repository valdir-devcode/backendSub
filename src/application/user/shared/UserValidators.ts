// src/application/user/shared/UserValidators.ts
import { ValidationException } from '../../shared/errors.js';

export class UserValidators {
  static assertString(value: unknown, field: string): asserts value is string {
    if (typeof value !== 'string') {
      throw new ValidationException(`${field} é obrigatório`);
    }
  }

  static validateUsername(username: string): void {
    this.assertString(username, 'Username');
    if (username.length < 3 || username.length > 15) {
      throw new ValidationException('Username deve ter entre 3 e 15 caracteres');
    }
    if (!/^[a-z0-9._-]+$/.test(username)) {
      throw new ValidationException('Username deve conter apenas letras minúsculas, números, ponto, underline ou hífen');
    }
  }

  static validatePassword(password: string): void {
    this.assertString(password, 'Senha');
    if (password.length < 8) {
      throw new ValidationException('Senha deve ter no mínimo 8 caracteres');
    }
    if (Buffer.byteLength(password, 'utf8') > 256) {
      throw new ValidationException('Senha não pode exceder 256 bytes');
    }
    if (!/[A-Z]/.test(password)) {
      throw new ValidationException('Senha deve conter pelo menos uma letra maiúscula');
    }
    if (!/[0-9]/.test(password)) {
      throw new ValidationException('Senha deve conter pelo menos um número');
    }
    if (!/[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/`~;']/u.test(password)) {
      throw new ValidationException('Senha deve conter pelo menos um símbolo');
    }
    
    // Bloqueia explicitamente < e > para prevenir XSS em logs ou frontend
    if (/[<>]/.test(password)) {
      throw new ValidationException('Senha não pode conter "<" ou ">"');
    }
    
    // Bloqueia caracteres nulos e strings malformadas (unpaired surrogates)
    if (/\u0000/.test(password) || /[\uD800-\uDFFF]/.test(password)) {
      throw new ValidationException('Senha contém caracteres inválidos');
    }
  }

  static validateNomeGlobal(raw: unknown): string {
    this.assertString(raw, 'Nome global');
    
    // Verificação compatível de unpaired surrogates (substitui isWellFormed)
    if (/[\uD800-\uDFFF]/.test(raw)) {
      throw new ValidationException('Nome global contém caracteres inválidos');
    }
    
    const v = raw.normalize('NFC').trim();
    if (/[\p{Cc}\p{Cf}\u2028\u2029]/u.test(v)) {
      throw new ValidationException('Nome global contém caracteres não permitidos');
    }
    
    const len = [...v].length;
    if (len < 1 || len > 30) {
      throw new ValidationException('Nome global deve ter entre 1 e 30 caracteres');
    }
    
    return v;
  }
}
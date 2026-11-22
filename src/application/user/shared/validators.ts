// src/application/user/shared/validators.ts

export class UserValidators {
  static validateUsername(username: string): void {
    if (!username || typeof username !== 'string') {
      throw new Error('Username é obrigatório');
    }
    if (username.length < 3 || username.length > 15) {
      throw new Error('Username deve ter entre 3 e 15 caracteres');
    }
    if (!/^[a-z0-9._-]+$/.test(username)) {
      throw new Error('Username deve conter apenas letras minúsculas, números, ".", "_" ou "-"');
    }
  }

  static validatePassword(password: string): void {
    if (!password || typeof password !== 'string') {
      throw new Error('Senha é obrigatória');
    }
    if (password.length < 8) {
      throw new Error('Senha deve ter no mínimo 8 caracteres');
    }
    if (!/[A-Z]/.test(password)) {
      throw new Error('Senha deve conter pelo menos uma letra maiúscula');
    }
    if (!/[0-9]/.test(password)) {
      throw new Error('Senha deve conter pelo menos um número');
    }
    if (!/[^a-zA-Z0-9]/.test(password)) {
      throw new Error('Senha deve conter pelo menos um símbolo');
    }
    if (/[<>]/.test(password)) {
      throw new Error('Senha não pode conter os caracteres "<" ou ">"');
    }
  }

  static validateNomeGlobal(nomeGlobal: string): void {
    if (!nomeGlobal || typeof nomeGlobal !== 'string') {
      throw new Error('Nome global é obrigatório');
    }
    if (nomeGlobal.length < 1 || nomeGlobal.length > 30) {
      throw new Error('Nome global deve ter entre 1 e 30 caracteres');
    }
  }
}
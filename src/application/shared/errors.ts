// src/application/shared/errors.ts
export class DomainError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string
  ) {
    super(message);
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationException extends DomainError {
  constructor(message: string) {
    super(message, 400, 'VALIDATION');
  }
}

export class AuthenticationError extends DomainError {
  constructor(message: string = 'Credenciais inválidas') {
    super(message, 401, 'UNAUTHENTICATED');
  }
}

export class ForbiddenError extends DomainError {
  constructor(message: string = 'Acesso negado') {
    super(message, 403, 'FORBIDDEN');
  }
}

export class NotFoundError extends DomainError {
  constructor(message: string = 'Não encontrado') {
    super(message, 404, 'NOT_FOUND');
  }
}

export class ConflictError extends DomainError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
  }
}
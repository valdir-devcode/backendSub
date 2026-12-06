// src/application/message/shared/MessageValidators.ts
import { ValidationException } from '../../shared/errors.js';

export class MessageValidators {
  static validateContent(content: string): void {
    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      throw new ValidationException('O conteúdo da mensagem é obrigatório');
    }

    if (content.length > 500) {
      throw new ValidationException('A mensagem não pode exceder 500 caracteres');
    }
  }
}
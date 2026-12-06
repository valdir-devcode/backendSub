// src/infra/nest/filters/DomainErrorFilter.ts
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { DomainError } from '../../../application/shared/errors.js';

@Catch()
export class DomainErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errors');

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    // 1. Erros de domínio (nossos erros de negócio)
    if (exception instanceof DomainError) {
      return response.status(exception.status).json({
        statusCode: exception.status,
        message: exception.message,
        code: exception.code,
      });
    }

    // 2. Exceções HTTP do NestJS (401/403 dos guards, 404 de rota, 413 do body)
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      const message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : (exceptionResponse as any).message ?? exception.message;

      return response.status(status).json({
        statusCode: status,
        message,
      });
    }

    // 3. Qualquer outra coisa: log interno, resposta genérica.
    // NUNCA vaza stack trace, erro do Prisma, connection string, etc.
    const errorMessage =
      exception instanceof Error ? exception.message : 'erro desconhecido';
    this.logger.error(errorMessage, exception instanceof Error ? exception.stack : undefined);

    return response.status(500).json({
      statusCode: 500,
      message: 'Erro interno',
    });
  }
}
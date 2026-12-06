// src/infra/nest/guards/SessionGuard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Inject,
} from '@nestjs/common';
import { Request } from 'express';
import { Repository } from '../../../domain/repository/Repository.js';
import { Session } from '../../../domain/entities/Session.js';
import { User } from '../../../domain/entities/User.js';
import crypto from 'crypto';

// Tokens definidos aqui para evitar ciclo de dependência com o UserModule
export const SESSION_REPOSITORY_TOKEN = 'REPOSITORY:Session';
export const USER_REPOSITORY_TOKEN = 'REPOSITORY:User';

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    @Inject(SESSION_REPOSITORY_TOKEN)
    private readonly sessionRepository: Repository<Session>,
    @Inject(USER_REPOSITORY_TOKEN)
    private readonly userRepository: Repository<User>
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const sessionCookie = request.cookies?.session;

    if (!sessionCookie || typeof sessionCookie !== 'string') {
      throw new UnauthorizedException('Sessão não fornecida');
    }

    const idHash = crypto.createHash('sha256').update(sessionCookie).digest('hex');
    const session = await this.sessionRepository.findById(idHash);

    if (!session || session.isExpired()) {
      if (session) await this.sessionRepository.delete(idHash);
      throw new UnauthorizedException('Sessão inválida ou expirada');
    }

    const user = await this.userRepository.findById(session.userId);
    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado');
    }

    (request as any).user = {
      id: user.id,
      username: user.username,
      nomeGlobal: user.nomeGlobal,
      role: user.role,
    };

    return true;
  }
}
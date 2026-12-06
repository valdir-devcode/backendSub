// src/infra/nest/guards/JwtAuthGuard.ts
import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { TokenProvider } from '../../../domain/services/TokenProvider.js';
import { UserOutputDTO } from '../../../application/user/dto/UserOutputDTO.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly tokenProvider: TokenProvider) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('Token não fornecido');
    }

    const [, token] = authHeader.split(' ');
    if (!token) {
      throw new UnauthorizedException('Token inválido');
    }

    try {
      const user = await this.tokenProvider.verify<UserOutputDTO>(token);
      request.user = user;
      return true;
    } catch (error) {
      throw new UnauthorizedException('Token inválido ou expirado');
    }
  }
}
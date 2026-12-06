// src/infra/providers/JwtTokenProvider.ts
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TokenProvider } from '../../domain/services/TokenProvider.js';

@Injectable()
export class JwtTokenProvider implements TokenProvider {
  constructor(private readonly jwtService: JwtService) {}

  async generate<T extends object>(payload: T, options?: { expiresIn?: string | number }): Promise<string> {
    return this.jwtService.signAsync(payload, {
      expiresIn: (options?.expiresIn ?? process.env.JWT_EXPIRES_IN ?? '7d') as any,
    });
  }

  async verify<T extends object>(token: string): Promise<T> {
    return this.jwtService.verifyAsync<T>(token);
  }
}
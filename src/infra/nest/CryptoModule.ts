import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { HashProvider } from '../../domain/services/HashProvider.js';
import { TokenProvider } from '../../domain/services/TokenProvider.js';
import { Argon2HashProvider } from '../providers/Argon2HashProvider.js';
import { JwtTokenProvider } from '../providers/JwtTokenProvider.js';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'fallback-secret-key-for-tests',
      signOptions: { expiresIn: '12h' },
    }),
  ],
  providers: [
    { provide: HashProvider, useClass: Argon2HashProvider },
    { provide: TokenProvider, useClass: JwtTokenProvider },
  ],
  exports: [HashProvider, TokenProvider, JwtModule], // <-- JwtModule exportado aqui
})
export class CryptoModule {}
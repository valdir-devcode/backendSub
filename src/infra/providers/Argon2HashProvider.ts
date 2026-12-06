// src/infra/providers/Argon2HashProvider.ts
import { Injectable, OnModuleInit } from '@nestjs/common';
import { HashProvider } from '../../domain/services/HashProvider.js';
import argon2, { HashOptions } from 'argon2';
import crypto from 'crypto';

@Injectable()
export class Argon2HashProvider implements HashProvider, OnModuleInit {
  private dummyHash!: string;
  
  // Tipagem explícita para satisfazer o TypeScript do pacote argon2
  private readonly options: HashOptions = {
    type: argon2.argon2id,
    memoryCost: 65536, // 64 MB de RAM (aumenta drasticamente o custo de ataques com GPU)
    timeCost: 3,       // 3 iterações
    parallelism: 1,    // 1 thread (evita DoS no servidor)
  };

  async onModuleInit() {
    // Pré-computa o hash dummy no boot para não atrasar o primeiro login
    const randomPassword = crypto.randomBytes(16).toString('hex');
    this.dummyHash = await argon2.hash(randomPassword, this.options);
  }

  async hash(password: string): Promise<string> {
    return argon2.hash(password, this.options);
  }

  async compare(password: string, hash: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, password);
    } catch {
      return false;
    }
  }

  async compareAgainstDummy(password: string): Promise<void> {
    // Gasta exatamente a mesma memória e tempo de CPU que um hash real
    await argon2.verify(this.dummyHash, password);
  }
}
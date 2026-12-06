// src/infra/prisma/PrismaService.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as dotenv from 'dotenv';

// 1. Carrega as variáveis de ambiente do .env na raiz do projeto
dotenv.config();

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const connectionString = process.env.DATABASE_URL;
    
    // 2. Falha rápida e clara se a variável não existir
    if (!connectionString) {
      throw new Error('DATABASE_URL não encontrada. Adicione-a ao seu arquivo .env na raiz do projeto.');
    }

    // 3. Configura o driver adapter obrigatório no Prisma 7
    const adapter = new PrismaPg({ connectionString });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
// src/infra/nest/DatabaseModule.ts
import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/PrismaService.js';

@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class DatabaseModule {}
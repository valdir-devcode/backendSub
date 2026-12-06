// src/infra/nest/repository.provider.ts
import { Provider } from '@nestjs/common';
import { BaseEntity } from '../../domain/repository/Repository.js';
import { PrismaService } from '../prisma/PrismaService.js';
import { PrismaRepository } from '../prisma/PrismaRepository.js';


export function createRepositoryProvider<T extends BaseEntity>(
  entityName: string,
  modelName: string,
): { token: symbol; provider: Provider } {
  const token = Symbol.for(`REPOSITORY:${entityName}`);

  return {
    token,
    provider: {
      provide: token,
      useFactory: (prisma: PrismaService) => new PrismaRepository<T>(prisma, modelName),
      inject: [PrismaService],
    },
  };
}
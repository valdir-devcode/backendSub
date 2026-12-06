// test/infra/nest/database.module.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseModule } from '../../../src/infra/nest/DatabaseModule.js';
import { PrismaService } from '../../../src/infra/prisma/PrismaService.js';

describe('DatabaseModule', () => {
  let module: TestingModule;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [DatabaseModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        $connect: () => Promise.resolve(),
        $disconnect: () => Promise.resolve(),
      })
      .compile();
  });

  it('deve carregar o módulo sem erros', () => {
    expect(module).toBeDefined();
  });
});
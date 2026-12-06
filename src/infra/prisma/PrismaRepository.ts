// src/infra/prisma/PrismaRepository.ts
import { Repository, BaseEntity } from '../../domain/repository/Repository.js';
import { PrismaService } from './PrismaService.js';

// REMOVIDO: a palavra-chave 'abstract'. Agora é uma classe concreta instanciável.
export class PrismaRepository<Entity extends BaseEntity> implements Repository<Entity> {
  constructor(
    protected readonly prisma: PrismaService,
    protected readonly modelName: string
  ) {}

  async save(entity: Entity): Promise<void> {
    await (this.prisma as any)[this.modelName].upsert({
      where: { id: entity.id },
      update: entity,
      create: entity,
    });
  }

  async findById(id: string): Promise<Entity | null> {
    const data = await (this.prisma as any)[this.modelName].findUnique({
      where: { id },
    });
    return data;
  }

  async findOneBy(criteria: Partial<Entity>): Promise<Entity | null> {
    return await (this.prisma as any)[this.modelName].findFirst({
      where: criteria,
    });
  }

  async findBy(criteria: Partial<Entity>): Promise<Entity[]> {
    return await (this.prisma as any)[this.modelName].findMany({
      where: criteria,
    });
  }

  async countBy(criteria: Partial<Entity>): Promise<number> {
    return await (this.prisma as any)[this.modelName].count({
      where: criteria,
    });
  }

  async delete(id: string): Promise<void> {
    await (this.prisma as any)[this.modelName].delete({
      where: { id },
    });
  }

  async findAll(): Promise<Entity[]> {
    return await (this.prisma as any)[this.modelName].findMany();
  }
}
import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';
import { Repository } from '../../domain/repository/Repository.js';

export interface BaseEntity {
  id: string;
}

@Injectable()
export class PrismaRepository<Entity extends BaseEntity> implements Repository<Entity> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly modelName: string, // Ex: 'user', 'chat', 'message'
  ) {}

  private get model() {
    return (this.prisma as any)[this.modelName];
  }

  async save(entity: Entity): Promise<void> {
    // Upsert: se o id já existe, atualiza. Se não, cria.
    await this.model.upsert({
      where: { id: entity.id },
      update: entity,
      create: entity,
    });
  }

  async findById(id: string): Promise<Entity | null> {
    return await this.model.findUnique({ where: { id } });
  }

  async findOneBy(criteria: Partial<Entity>): Promise<Entity | null> {
    return await this.model.findFirst({ where: criteria as any });
  }

  async findBy(criteria: Partial<Entity>): Promise<Entity[]> {
    return await this.model.findMany({ where: criteria as any });
  }

  async countBy(criteria: Partial<Entity>): Promise<number> {
    return await this.model.count({ where: criteria as any });
  }

  async delete(id: string): Promise<void> {
    await this.model.delete({ where: { id } });
  }

  async findAll(): Promise<Entity[]> {
    return await this.model.findMany();
  }
}
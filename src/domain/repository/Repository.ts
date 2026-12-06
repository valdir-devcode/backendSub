// src/domain/repository/Repository.ts
export interface BaseEntity {
  id: string;
}

export abstract class Repository<Entity extends BaseEntity> {
  abstract save(entity: Entity): Promise<void>;
  abstract findById(id: string): Promise<Entity | null>;
  abstract findOneBy(criteria: Partial<Entity>): Promise<Entity | null>;
  abstract findBy(criteria: Partial<Entity>): Promise<Entity[]>;
  abstract countBy(criteria: Partial<Entity>): Promise<number>;
  abstract delete(id: string): Promise<void>;
  abstract findAll(): Promise<Entity[]>;
}
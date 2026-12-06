// src/domain/entities/Session.ts
import crypto from 'crypto';

export class Session {
  constructor(
    public readonly id: string, // Satisfaz o Repository<Entity> (aqui contém o valor do hash)
    public readonly userId: string,
    public readonly createdAt: Date,
    public readonly expiresAt: Date
  ) {}

  static create(userId: string, expiresAt: Date): { session: Session; plainId: string } {
    const plainId = crypto.randomBytes(32).toString('hex');
    const idHash = crypto.createHash('sha256').update(plainId).digest('hex');
    
    const session = new Session(idHash, userId, new Date(), expiresAt);
    return { session, plainId };
    }

  static reconstitute(
    id: string,
    userId: string,
    createdAt: Date,
    expiresAt: Date
  ): Session {
    return new Session(id, userId, createdAt, expiresAt);
  }

  isExpired(): boolean {
    return this.expiresAt < new Date();
  }
}
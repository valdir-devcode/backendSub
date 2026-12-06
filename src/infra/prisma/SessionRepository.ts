// src/infra/prisma/SessionRepository.ts
import { Injectable } from '@nestjs/common';
import { PrismaRepository } from './PrismaRepository.js';
import { Session } from '../../domain/entities/Session.js';
import { PrismaService } from './PrismaService.js';

@Injectable()
export class SessionRepository extends PrismaRepository<Session> {
  constructor(prisma: PrismaService) {
    super(prisma, 'session');
  }

  async findById(id: string): Promise<Session | null> {
    const data = await this.prisma.session.findUnique({
      where: { idHash: id },
    });
    
    if (!data) return null;
    
    return Session.reconstitute(data.idHash, data.userId, data.createdAt, data.expiresAt);
  }

  async save(session: Session): Promise<void> {
    await this.prisma.session.upsert({
      where: { idHash: session.id },
      update: {
        userId: session.userId,
        expiresAt: session.expiresAt,
      },
      create: {
        idHash: session.id,
        userId: session.userId,
        createdAt: session.createdAt,
        expiresAt: session.expiresAt,
      },
    });
  }

  async deleteByUserId(userId: string): Promise<void> {
    await this.prisma.session.deleteMany({
      where: { userId },
    });
  }
}
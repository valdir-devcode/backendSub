// src/domain/entities/Message.ts
import crypto from 'crypto';

export type MessageId = string;

export class Message {
  constructor(
    public readonly id: MessageId,
    public content: string,
    public authorId: string,
    public authorUsername: string,
    public createdAt: Date
  ) {}

  static create(
    content: string,
    authorId: string,
    authorUsername: string
  ): Message {
    const id = crypto.randomUUID();
    const now = new Date();
    return new Message(id, content, authorId, authorUsername, now);
  }

  static reconstitute(
    id: MessageId,
    content: string,
    authorId: string,
    authorUsername: string,
    createdAt: Date
  ): Message {
    return new Message(id, content, authorId, authorUsername, createdAt);
  }
}
// src/application/message/dto/ListMessagesOutputDTO.ts
import type { MessageOutputDTO } from './MessageOutputDTO.js';

export interface ListMessagesOutputDTO {
  messages: MessageOutputDTO[];
}
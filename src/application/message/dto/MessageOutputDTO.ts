// src/application/message/dto/MessageOutputDTO.ts
export interface MessageOutputDTO {
  id: string;
  content: string;
  authorUsername: string;
  createdAt: Date;
}
// src/application/message/useCase/ListMessagesUseCase.ts
import { UseCase } from '../../decorators/UseCase.js';
import { Repository } from '../../../domain/repository/Repository.js';
import { Message } from '../../../domain/entities/Message.js';
import { ListMessagesOutputDTO } from '../dto/ListMessagesOutputDTO.js';
import { MessageOutputDTO } from '../dto/MessageOutputDTO.js';

@UseCase()
export class ListMessagesUseCase {
  constructor(
    private readonly messageRepository: Repository<Message>
  ) {}

  async execute(): Promise<ListMessagesOutputDTO> {
    const allMessages = await this.messageRepository.findAll();

    // PROTEÇÃO: Fallback para 0 se createdAt for undefined
    allMessages.sort((a, b) => 
      (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)
    );

    const latestMessages = allMessages.slice(0, 200);
    latestMessages.reverse();

    return {
      messages: latestMessages.map(msg => this.mapToOutput(msg)),
    };
  }

  private mapToOutput(message: Message): MessageOutputDTO {
    console.log(message);
    
    return {
      id: message.id,
      content: message.content,
      authorUsername: message.authorUsername,
      createdAt: message.createdAt,
    };
  }
}
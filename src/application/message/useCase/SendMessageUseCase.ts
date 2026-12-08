// src/application/message/useCase/SendMessageUseCase.ts
import { UseCase } from '../../decorators/UseCase.js';
import { Repository } from '../../../domain/repository/Repository.js';
import { Message } from '../../../domain/entities/Message.js';
import { User } from '../../../domain/entities/User.js';
import { SendMessageInputDTO } from '../dto/SendMessageInputDTO.js';
import { MessageOutputDTO } from '../dto/MessageOutputDTO.js';
import { MessageValidators } from '../shared/MessageValidators.js';

@UseCase()
export class SendMessageUseCase {
  constructor(
    private readonly messageRepository: Repository<Message>,
    private readonly userRepository: Repository<User>
  ) {}

  async execute(input: SendMessageInputDTO, authorId: string): Promise<MessageOutputDTO> {
    MessageValidators.validateContent(input.content);

    const author = await this.userRepository.findById(authorId);
    if (!author) {
      throw new Error('Usuário não encontrado ou sessão inválida');
    }



    const message = Message.create(input.content, author.id, author.nomeGlobal);
    await this.messageRepository.save(message);

    const allMessages = await this.messageRepository.findAll();
    if (allMessages.length > 200) {
      // PROTEÇÃO: Fallback para 0 se createdAt for undefined (dados corrompidos no DB)
      allMessages.sort((a, b) => 
        (a.createdAt?.getTime() ?? 0) - (b.createdAt?.getTime() ?? 0)
      );
      
      const excessCount = allMessages.length - 200;
      for (let i = 0; i < excessCount; i++) {
        await this.messageRepository.delete(allMessages[i].id);
      }
    }

    return this.mapToOutput(message);
  }

  private mapToOutput(message: Message): MessageOutputDTO {
    return {
      id: message.id,
      content: message.content,
      authorUsername: message.authorUsername,
      createdAt: message.createdAt,
    };
  }
}
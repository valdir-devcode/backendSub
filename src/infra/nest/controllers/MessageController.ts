import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { SessionGuard } from '../guards/SessionGuard.js';
import { CurrentUser } from '../decorators/CurrentUser.js';
import { SendMessageUseCase } from '../../../application/message/useCase/SendMessageUseCase.js';
import { ListMessagesUseCase } from '../../../application/message/useCase/ListMessagesUseCase.js';
import type { SendMessageInputDTO } from '../../../application/message/dto/SendMessageInputDTO.js';
import type { ListMessagesOutputDTO } from '../../../application/message/dto/ListMessagesOutputDTO.js';
import type { MessageOutputDTO } from '../../../application/message/dto/MessageOutputDTO.js';

@Controller('messages')
export class MessageController {
  constructor(
    private readonly sendMessageUseCase: SendMessageUseCase,
    private readonly listMessagesUseCase: ListMessagesUseCase,
  ) {}

  // Leitura publica (anonyma)
  @Get()
  async listMessages(): Promise<ListMessagesOutputDTO> {
    return this.listMessagesUseCase.execute();
  }

  // Escrita exige sessao (cookie session) -> SessionGuard, igual ao UserController
  @Post()
  @UseGuards(SessionGuard)
  async sendMessage(
    @Body() input: SendMessageInputDTO,
    @CurrentUser('id') authorId: string,
  ): Promise<MessageOutputDTO> {
    return this.sendMessageUseCase.execute(input, authorId);
  }
}

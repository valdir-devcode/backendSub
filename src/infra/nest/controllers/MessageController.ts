// src/infra/nest/controllers/MessageController.ts
import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../guards/JwtAuthGuard.js';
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

  // Leitura é pública (anônima), conforme sua premissa
  @Get()
  async listMessages(): Promise<ListMessagesOutputDTO> {
    return this.listMessagesUseCase.execute();
  }

  // Escrita é restrita a usuários autenticados (que pagaram/têm conta)
  @Post()
  @UseGuards(JwtAuthGuard)
  async sendMessage(
    @Body() input: SendMessageInputDTO,
    @CurrentUser('id') authorId: string, // Vem do token, impossível de forjar pelo cliente
  ): Promise<MessageOutputDTO> {
    // O authorId é injetado aqui. O input contém APENAS { content: "..." }
    return this.sendMessageUseCase.execute(input, authorId);
  }
}
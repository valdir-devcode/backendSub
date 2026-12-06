// src/infra/nest/MessageModule.ts
import { Module } from '@nestjs/common';
import { DatabaseModule } from './DatabaseModule.js';
import { CryptoModule } from './CryptoModule.js'; // <-- ADICIONE ISSO (para o TokenProvider do Guard)
import { UserModule, USER_REPOSITORY } from './UserModule.js'; // <-- IMPORTE O TOKEN EXPORTADO
import { createRepositoryProvider } from './createRepositoryProvider.js';
import { registerUseCase } from './registerUseCase.js';
import { Message } from '../../domain/entities/Message.js';
import { SendMessageUseCase } from '../../application/message/useCase/SendMessageUseCase.js';
import { ListMessagesUseCase } from '../../application/message/useCase/ListMessagesUseCase.js';
import { MessageController } from './controllers/MessageController.js';

const { token: MESSAGE_REPOSITORY, provider: messageRepositoryProvider } =
  createRepositoryProvider<Message>('Message', 'message');

@Module({
  imports: [DatabaseModule, UserModule, CryptoModule], // <-- ADICIONE CryptoModule
  controllers: [MessageController],
  providers: [
    messageRepositoryProvider,
    // Agora usa o USER_REPOSITORY importado, garantindo que é o MESMO símbolo
    registerUseCase(SendMessageUseCase, [MESSAGE_REPOSITORY, USER_REPOSITORY]),
    registerUseCase(ListMessagesUseCase, [MESSAGE_REPOSITORY]),
  ],
  exports: [],
})
export class MessageModule {}
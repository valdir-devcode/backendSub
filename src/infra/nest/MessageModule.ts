import { Module } from '@nestjs/common';
import { DatabaseModule } from './DatabaseModule.js';
import { CryptoModule } from './CryptoModule.js';
import { UserModule, USER_REPOSITORY } from './UserModule.js';
import { createRepositoryProvider } from './createRepositoryProvider.js';
import { registerUseCase } from './registerUseCase.js';
import { Message } from '../../domain/entities/Message.js';
import { SendMessageUseCase } from '../../application/message/useCase/SendMessageUseCase.js';
import { ListMessagesUseCase } from '../../application/message/useCase/ListMessagesUseCase.js';
import { MessageController } from './controllers/MessageController.js';
import { SessionGuard } from './guards/SessionGuard.js';

const { token: MESSAGE_REPOSITORY, provider: messageRepositoryProvider } =
  createRepositoryProvider<Message>('Message', 'message');

@Module({
  imports: [DatabaseModule, UserModule, CryptoModule],
  controllers: [MessageController],
  providers: [
    messageRepositoryProvider,
    registerUseCase(SendMessageUseCase, [MESSAGE_REPOSITORY, USER_REPOSITORY]),
    registerUseCase(ListMessagesUseCase, [MESSAGE_REPOSITORY]),
    SessionGuard,
  ],
  exports: [],
})
export class MessageModule {}

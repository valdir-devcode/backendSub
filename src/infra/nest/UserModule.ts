// src/infra/nest/UserModule.ts
import { Module } from '@nestjs/common';
import { CryptoModule } from './CryptoModule.js';
import { DatabaseModule } from './DatabaseModule.js';
import { createRepositoryProvider } from './createRepositoryProvider.js';
import { registerUseCase } from './registerUseCase.js';
import { User } from '../../domain/entities/User.js';
import { HashProvider } from '../../domain/services/HashProvider.js';
import { TokenProvider } from '../../domain/services/TokenProvider.js';
import { RegisterUserUseCase } from '../../application/user/useCase/RegisterUserUseCase.js';
import { LoginUserUseCase } from '../../application/user/useCase/LoginUserUseCase.js';
import { GetUserProfileUseCase } from '../../application/user/useCase/GetUserProfileUseCase.js';
import { UpdateUserProfileUseCase } from '../../application/user/useCase/UpdateUserProfileUseCase.js';
import { DeleteUserUseCase } from '../../application/user/useCase/DeleteUserUseCase.js';
import { UserController } from './controllers/UserController.js';
import { SessionRepository } from '../prisma/SessionRepository.js';
import { SessionGuard, SESSION_REPOSITORY_TOKEN, USER_REPOSITORY_TOKEN } from './guards/SessionGuard.js';

export const { token: USER_REPOSITORY, provider: userRepositoryProvider } =
  createRepositoryProvider<User>('User', 'user');

@Module({
  imports: [CryptoModule, DatabaseModule],
  providers: [
    userRepositoryProvider,
    SessionRepository,
    {
      provide: SESSION_REPOSITORY_TOKEN,
      useClass: SessionRepository,
    },
    {
      provide: USER_REPOSITORY_TOKEN,
      useExisting: USER_REPOSITORY, // Reutiliza o provider já registrado
    },
    registerUseCase(RegisterUserUseCase, [USER_REPOSITORY, SESSION_REPOSITORY_TOKEN, HashProvider]),
    registerUseCase(LoginUserUseCase, [USER_REPOSITORY, SESSION_REPOSITORY_TOKEN, HashProvider]),
    registerUseCase(GetUserProfileUseCase, [USER_REPOSITORY]),
    registerUseCase(UpdateUserProfileUseCase, [USER_REPOSITORY, HashProvider]),
    registerUseCase(DeleteUserUseCase, [USER_REPOSITORY, HashProvider]),
    SessionGuard,
  ],
  controllers: [UserController],
  exports: [
    RegisterUserUseCase,
    LoginUserUseCase,
    GetUserProfileUseCase,
    UpdateUserProfileUseCase,
    DeleteUserUseCase,
    USER_REPOSITORY,
    SESSION_REPOSITORY_TOKEN,
    SessionGuard,
  ],
})
export class UserModule {}
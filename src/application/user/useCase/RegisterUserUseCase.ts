// src/application/user/useCase/RegisterUserUseCase.ts
import { UseCase } from '../../decorators/UseCase.js';
import { Repository } from '../../../domain/repository/Repository.js';
import { User } from '../../../domain/entities/User.js';
import { Session } from '../../../domain/entities/Session.js';
import { HashProvider } from '../../../domain/services/HashProvider.js';
import type { CreateUserInputDTO } from '../dto/CreateUserInputDTO.js';
import type { UserOutputDTO } from '../dto/UserOutputDTO.js';
import { UserValidators } from '../shared/UserValidators.js';
import { ConflictError } from '../../shared/errors.js';
import { parseDuration } from '../../../config/duration.js';

@UseCase()
export class RegisterUserUseCase {
  constructor(
    private readonly userRepository: Repository<User>,
    private readonly sessionRepository: Repository<Session>,
    private readonly hashProvider: HashProvider
  ) {}

  async execute(
    input: CreateUserInputDTO
  ): Promise<{ user: UserOutputDTO; sessionId: string; expiresAt: Date }> {
    UserValidators.assertString(input?.username, 'username');
    UserValidators.assertString(input?.password, 'password');
    UserValidators.assertString(input?.nomeGlobal, 'nomeGlobal');

    UserValidators.validateUsername(input.username);
    UserValidators.validatePassword(input.password);
    const nomeGlobal = UserValidators.validateNomeGlobal(input.nomeGlobal);

    const existingUser = await this.userRepository.findOneBy({ username: input.username });
    if (existingUser) {
      throw new ConflictError('Username já está em uso');
    }

    const passwordHash = await this.hashProvider.hash(input.password);
    const user = User.create(input.username, nomeGlobal, passwordHash);
    await this.userRepository.save(user);

    const sessionTtlMs = parseDuration(process.env.SESSION_TTL || '12h');
    const expiresAt = new Date(Date.now() + sessionTtlMs);
    const { session, plainId } = Session.create(user.id, expiresAt);
    await this.sessionRepository.save(session);

    return { user: this.mapToOutput(user), sessionId: plainId, expiresAt };
  }

  private mapToOutput(user: User): UserOutputDTO {
    return {
      id: user.id,
      username: user.username,
      nomeGlobal: user.nomeGlobal,
      role: user.role,
      createdAt: user.createdAt,
    };
  }
}
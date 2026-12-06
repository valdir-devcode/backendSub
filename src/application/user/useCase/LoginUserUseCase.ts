// src/application/user/useCase/LoginUserUseCase.ts
import { UseCase } from '../../decorators/UseCase.js';
import { Repository } from '../../../domain/repository/Repository.js';
import { User } from '../../../domain/entities/User.js';
import { Session } from '../../../domain/entities/Session.js';
import { HashProvider } from '../../../domain/services/HashProvider.js';
import type { LoginInputDTO } from '../dto/LoginInputDTO.js';
import type { UserOutputDTO } from '../dto/UserOutputDTO.js';
import { UserValidators } from '../shared/UserValidators.js';
import { AuthenticationError } from '../../shared/errors.js';
import { parseDuration } from '../../../config/duration.js';

const MAX_USERNAME_LENGTH = 15;
const MAX_PASSWORD_BYTES = 72;

@UseCase()
export class LoginUserUseCase {
  constructor(
    private readonly userRepository: Repository<User>,
    private readonly sessionRepository: Repository<Session>,
    private readonly hashProvider: HashProvider
  ) {}

  async execute(
    input: LoginInputDTO
  ): Promise<{ user: UserOutputDTO; sessionId: string; expiresAt: Date }> {
    UserValidators.assertString(input?.username, 'username');
    UserValidators.assertString(input?.password, 'password');

    if (
      input.username.length > MAX_USERNAME_LENGTH ||
      Buffer.byteLength(input.password, 'utf8') > MAX_PASSWORD_BYTES
    ) {
      throw new AuthenticationError();
    }

    const user = await this.userRepository.findOneBy({ username: input.username });
    if (!user) {
      await this.hashProvider.compareAgainstDummy(input.password);
      throw new AuthenticationError();
    }

    const passwordValid = await this.hashProvider.compare(input.password, user.passwordHash);
    if (!passwordValid) {
      throw new AuthenticationError();
    }

    const sessionTtlMs = parseDuration(process.env.SESSION_TTL || '12h');
    const expiresAt = new Date(Date.now() + sessionTtlMs);
    const { session, plainId } = Session.create(user.id, expiresAt);
    await this.sessionRepository.save(session);

    return { user: this.mapToOutput(user), sessionId: plainId, expiresAt };
  }

  private async burnHashCost(password: string): Promise<void> {
    await this.hashProvider.hash(password);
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
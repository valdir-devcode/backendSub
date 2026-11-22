// src/application/user/useCase/register-user.use-case.ts
import { Repository } from '../../../domain/repository/Repository.js';
import { User } from '../../../domain/entities/User.js';
import { HashProvider } from '../../../domain/services/HashProvider.js';
import { CreateUserInputDTO } from '../dto/create-user.input.dto.js';
import { UserOutputDTO } from '../dto/user.output.dto.js';
import { UserValidators } from '../shared/validators.js';

export class RegisterUserUseCase {
  constructor(
    private readonly userRepository: Repository<User>,
    private readonly hashProvider: HashProvider
  ) {}

  async execute(input: CreateUserInputDTO): Promise<UserOutputDTO> {
    // 1. Validações de formato
    UserValidators.validateUsername(input.username);
    UserValidators.validatePassword(input.password);

    // 2. Regra de unicidade
    const existingUser = await this.userRepository.findOneBy({ username: input.username });
    if (existingUser) {
      throw new Error('Username já está em uso');
    }

    // 3. Cria entidade
    const passwordHash = await this.hashProvider.hash(input.password);
    const user = User.create(input.username, input.nomeGlobal, passwordHash);

    // 4. Persiste
    await this.userRepository.save(user);

    // 5. Retorna DTO
    return this.mapToOutput(user);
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
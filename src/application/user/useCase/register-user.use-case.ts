// src/application/user/useCase/register-user.use-case.ts
import { Repository } from '../../../domain/repository/Repository.js';
import { User } from '../../../domain/entities/User.js';
import { HashProvider } from '../../../domain/services/HashProvider.js';
import { CreateUserInputDTO } from '../dto/create-user.input.dto.js';
import { UserOutputDTO } from '../dto/user.output.dto.js';

export class RegisterUserUseCase {
  constructor(
    private readonly userRepository: Repository<User>,
    private readonly hashProvider: HashProvider
  ) {}

  async execute(input: CreateUserInputDTO): Promise<UserOutputDTO> {
    // 1. Regra de Negócio (Application): Validação de formato básico
    if (input.password.length < 8) {
      throw new Error('A senha deve ter no mínimo 8 caracteres');
    }

    // 2. Regra de Negócio (Application): Checar unicidade do username
    const existingUser = await this.userRepository.findOneBy({ username: input.username });
    if (existingUser) {
      throw new Error('Username já está em uso');
    }

    // 3. Lógica de Domínio: Hashear senha e criar a Entidade
    const passwordHash = await this.hashProvider.hash(input.password);
    const user = User.create(input.username, input.nomeGlobal, passwordHash);

    // 4. Persistência (Infra via Interface do Domain)
    await this.userRepository.save(user);

    // 5. Retorno formatado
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
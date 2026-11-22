// src/application/user/useCase/login-user.use-case.ts
import { Repository } from '../../../domain/repository/Repository.js';
import { User } from '../../../domain/entities/User.js';
import { HashProvider } from '../../../domain/services/HashProvider.js';
import { TokenProvider } from '../../../domain/services/TokenProvider.js';
import { LoginInputDTO } from '../dto/login.input.dto.js';
import { UserOutputDTO } from '../dto/user.output.dto.js';

export class LoginUserUseCase {
  constructor(
    private readonly userRepository: Repository<User>,
    private readonly hashProvider: HashProvider,
    private readonly tokenProvider: TokenProvider
  ) {}

  async execute(input: LoginInputDTO): Promise<string> {
    // 1. Busca usuário
    const user = await this.userRepository.findOneBy({ username: input.username });
    if (!user) {
      throw new Error('Credenciais inválidas');
    }

    // 2. Compara senha
    const passwordValid = await this.hashProvider.compare(input.password, user.passwordHash);
    if (!passwordValid) {
      throw new Error('Credenciais inválidas');
    }

    // 3. Gera token com UserOutputDTO (dados públicos)
    const userOutput = this.mapToOutput(user);
    const token = await this.tokenProvider.generate(userOutput);

    return token;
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
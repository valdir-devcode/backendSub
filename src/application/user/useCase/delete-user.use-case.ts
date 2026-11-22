// src/application/user/useCase/delete-user.use-case.ts
import { Repository } from '../../../domain/repository/Repository.js';
import { User } from '../../../domain/entities/User.js';
import { HashProvider } from '../../../domain/services/HashProvider.js';
import { DeleteUserInputDTO } from '../dto/delete-user.input.dto.js';

export class DeleteUserUseCase {
  constructor(
    private readonly userRepository: Repository<User>,
    private readonly hashProvider: HashProvider
  ) {}

  async execute(input: DeleteUserInputDTO): Promise<void> {
    // 1. Busca usuário
    const user = await this.userRepository.findById(input.userId);
    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    // 2. Valida senha
    const passwordValid = await this.hashProvider.compare(input.password, user.passwordHash);
    if (!passwordValid) {
      throw new Error('Senha incorreta');
    }

    // 3. Deleta
    await this.userRepository.delete(input.userId);
  }
}
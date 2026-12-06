// src/application/user/useCase/DeleteUserUseCase.ts
import { UseCase } from '../../decorators/UseCase.js';
import { Repository } from '../../../domain/repository/Repository.js';
import { User } from '../../../domain/entities/User.js';
import { HashProvider } from '../../../domain/services/HashProvider.js';
import { DeleteUserInputDTO } from '../dto/DeleteUserInputDTO.js';

@UseCase()
export class DeleteUserUseCase {
  constructor(
    private readonly userRepository: Repository<User>,
    private readonly hashProvider: HashProvider
  ) {}

  async execute(input: DeleteUserInputDTO): Promise<void> {
    const user = await this.userRepository.findById(input.userId);
    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    const passwordValid = await this.hashProvider.compare(input.password, user.passwordHash);
    if (!passwordValid) {
      throw new Error('Senha incorreta');
    }

    await this.userRepository.delete(input.userId);
  }
}
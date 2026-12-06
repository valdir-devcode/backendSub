// src/application/user/useCase/UpdateUserProfileUseCase.ts
import { UseCase } from '../../decorators/UseCase.js';
import { Repository } from '../../../domain/repository/Repository.js';
import { User } from '../../../domain/entities/User.js';
import { HashProvider } from '../../../domain/services/HashProvider.js';
import { UpdateUserProfileInputDTO } from '../dto/UpdateUserProfileInputDTO.js';
import { UserOutputDTO } from '../dto/UserOutputDTO.js';
import { UserValidators } from '../shared/UserValidators.js';

@UseCase()
export class UpdateUserProfileUseCase {
  constructor(
    private readonly userRepository: Repository<User>,
    private readonly hashProvider: HashProvider
  ) {}

  async execute(input: UpdateUserProfileInputDTO): Promise<UserOutputDTO> {
    const user = await this.userRepository.findById(input.userId);
    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    const passwordValid = await this.hashProvider.compare(input.currentPassword, user.passwordHash);
    if (!passwordValid) {
      throw new Error('Senha atual incorreta');
    }

    if (input.nomeGlobal !== undefined) {
      UserValidators.validateNomeGlobal(input.nomeGlobal);
    }
    if (input.newPassword !== undefined) {
      UserValidators.validatePassword(input.newPassword);
    }

    if (!input.nomeGlobal && !input.newPassword) {
      throw new Error('Nenhum campo para atualizar');
    }

    if (input.nomeGlobal) {
      user.changeNomeGlobal(input.nomeGlobal);
    }

    if (input.newPassword) {
      const newPasswordHash = await this.hashProvider.hash(input.newPassword);
      user.changePassword(newPasswordHash);
    }

    await this.userRepository.save(user);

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
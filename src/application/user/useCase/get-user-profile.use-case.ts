// src/application/user/useCase/get-user-profile.use-case.ts
import { Repository } from '../../../domain/repository/Repository.js';
import { User } from '../../../domain/entities/User.js';
import { UserOutputDTO } from '../dto/user.output.dto.js';

export class GetUserProfileUseCase {
  constructor(
    private readonly userRepository: Repository<User>
  ) {}

  async execute(userId: string): Promise<UserOutputDTO> {
    // 1. Busca usuário
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    // 2. Retorna DTO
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
// src/application/user/useCase/GetUserProfileUseCase.ts
import { UseCase } from '../../decorators/UseCase.js';
import { Repository } from '../../../domain/repository/Repository.js';
import { User } from '../../../domain/entities/User.js';
import { UserOutputDTO } from '../dto/UserOutputDTO.js';

@UseCase()
export class GetUserProfileUseCase {
  constructor(
    private readonly userRepository: Repository<User>
  ) {}

  async execute(userId: string): Promise<UserOutputDTO> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('Usuário não encontrado');
    }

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
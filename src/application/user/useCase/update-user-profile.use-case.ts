import { Repository } from '../../../domain/repository/Repository.js';
import { User } from '../../../domain/entities/User.js';
import { HashProvider } from '../../../domain/services/HashProvider.js';
import { UpdateUserProfileInputDTO } from '../dto/update-user-profile.input.dto.js';
import { UserOutputDTO } from '../dto/user.output.dto.js';

export class UpdateUserProfileUseCase {
  constructor(
    private readonly userRepository: Repository<User>,
    private readonly hashProvider: HashProvider
  ) {}

  async execute(input: UpdateUserProfileInputDTO): Promise<UserOutputDTO> {
    // 1. Busca usuário
    const user = await this.userRepository.findById(input.userId);
    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    // 2. Valida senha atual
    const passwordValid = await this.hashProvider.compare(input.currentPassword, user.passwordHash);
    if (!passwordValid) {
      throw new Error('Senha atual incorreta');
    }

    // 3. Verifica se há algo para atualizar
    if (!input.nomeGlobal && !input.newPassword) {
      throw new Error('Nenhum campo para atualizar');
    }

    // 4. Atualiza nomeGlobal (se fornecido)
    if (input.nomeGlobal) {
      this.validateNomeGlobal(input.nomeGlobal);
      user.changeNomeGlobal(input.nomeGlobal);
    }

    // 5. Atualiza senha (se fornecida)
    if (input.newPassword) {
      this.validatePassword(input.newPassword);
      const newPasswordHash = await this.hashProvider.hash(input.newPassword);
      user.changePassword(newPasswordHash);
    }

    // 6. Persiste
    await this.userRepository.save(user);

    // 7. Retorna DTO
    return this.mapToOutput(user);
  }

  private validateNomeGlobal(nomeGlobal: string): void {
    if (!nomeGlobal || typeof nomeGlobal !== 'string') {
      throw new Error('Nome global é obrigatório');
    }
    if (nomeGlobal.length < 1 || nomeGlobal.length > 30) {
      throw new Error('Nome global deve ter entre 1 e 30 caracteres');
    }
  }

  private validatePassword(password: string): void {
    if (!password || typeof password !== 'string') {
      throw new Error('Senha é obrigatória');
    }
    if (password.length < 8) {
      throw new Error('Senha deve ter no mínimo 8 caracteres');
    }
    if (!/[A-Z]/.test(password)) {
      throw new Error('Senha deve conter pelo menos uma letra maiúscula');
    }
    if (!/[0-9]/.test(password)) {
      throw new Error('Senha deve conter pelo menos um número');
    }
    if (!/[^a-zA-Z0-9]/.test(password)) {
      throw new Error('Senha deve conter pelo menos um símbolo');
    }
    if (/[<>]/.test(password)) {
      throw new Error('Senha não pode conter os caracteres "<" ou ">"');
    }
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
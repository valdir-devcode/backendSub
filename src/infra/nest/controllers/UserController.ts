// src/infra/nest/controllers/UserController.ts
import { Controller, Get, Patch, Delete, Body, UseGuards, Req } from '@nestjs/common';
import type { Request } from 'express';
import { GetUserProfileUseCase } from '../../../application/user/useCase/GetUserProfileUseCase.js';
import { UpdateUserProfileUseCase } from '../../../application/user/useCase/UpdateUserProfileUseCase.js';
import { DeleteUserUseCase } from '../../../application/user/useCase/DeleteUserUseCase.js';
import type { UpdateUserProfileInputDTO } from '../../../application/user/dto/UpdateUserProfileInputDTO.js';
import type { DeleteUserInputDTO } from '../../../application/user/dto/DeleteUserInputDTO.js';
import type { UserOutputDTO } from '../../../application/user/dto/UserOutputDTO.js';
import { SessionGuard } from '../guards/SessionGuard.js';

@Controller('users')
@UseGuards(SessionGuard)
export class UserController {
  constructor(
    private readonly getUserProfileUseCase: GetUserProfileUseCase,
    private readonly updateUserProfileUseCase: UpdateUserProfileUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) {}

  @Get('me')
  async getProfile(@Req() req: Request): Promise<UserOutputDTO> {
    const userId = (req as any).user.id;
    return this.getUserProfileUseCase.execute(userId);
  }

  @Patch('me')
  async updateProfile(
    @Req() req: Request,
    @Body() input: Omit<UpdateUserProfileInputDTO, 'userId'>,
  ): Promise<UserOutputDTO> {
    const userId = (req as any).user.id;
    return this.updateUserProfileUseCase.execute({ ...input, userId });
  }

  @Delete('me')
  async deleteUser(
    @Req() req: Request,
    @Body() input: Omit<DeleteUserInputDTO, 'userId'>,
  ): Promise<void> {
    const userId = (req as any).user.id;
    return this.deleteUserUseCase.execute({ ...input, userId });
  }
}
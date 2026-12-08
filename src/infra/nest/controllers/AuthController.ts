// src/infra/nest/controllers/AuthController.ts
import { Controller, Post, Body, Res, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import { RegisterUserUseCase } from '../../../application/user/useCase/RegisterUserUseCase.js';
import { LoginUserUseCase } from '../../../application/user/useCase/LoginUserUseCase.js';
import type { CreateUserInputDTO } from '../../../application/user/dto/CreateUserInputDTO.js';
import type { LoginInputDTO } from '../../../application/user/dto/LoginInputDTO.js';

const SESSION_COOKIE = 'session';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly loginUserUseCase: LoginUserUseCase
  ) {}

  @Post('register')
  async register(@Body() input: CreateUserInputDTO, @Res() res: Response) {
    const { user, sessionId, expiresAt } = await this.registerUserUseCase.execute(input);

    console.log(user);
    

    this.setSessionCookie(res, sessionId, expiresAt);

    return res.status(HttpStatus.CREATED).json({ ...user, sessionId });
  }

  @Post('login')
  async login(@Body() input: LoginInputDTO, @Res() res: Response) {
    const { user, sessionId, expiresAt } = await this.loginUserUseCase.execute(input);

    this.setSessionCookie(res, sessionId, expiresAt);

    return res.status(HttpStatus.OK).json({ ...user, sessionId });
  }

  private setSessionCookie(res: Response, sessionId: string, expiresAt: Date): void {
    res.cookie(SESSION_COOKIE, sessionId, {
      httpOnly: true,
      sameSite: 'strict',
      path: '/',
      secure: process.env.COOKIE_SECURE === 'true',
      maxAge: Math.max(0, expiresAt.getTime() - Date.now()),
    });
  }
}
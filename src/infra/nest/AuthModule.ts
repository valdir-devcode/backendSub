// src/infra/nest/AuthModule.ts
import { Module } from '@nestjs/common';
import { AuthController } from './controllers/AuthController.js';
import { UserModule } from './UserModule.js';

@Module({
  imports: [UserModule],
  controllers: [AuthController],
})
export class AuthModule {}
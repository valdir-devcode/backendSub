// src/app.module.ts
import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { UserModule } from './infra/nest/UserModule.js';
import { AuthModule } from './infra/nest/AuthModule.js';
import { MessageModule } from './infra/nest/MessageModule.js';
import { DomainErrorFilter } from './infra/nest/filters/DomainErrorFilter.js';

@Module({
  imports: [UserModule, AuthModule, MessageModule],
  providers: [
    {
      provide: APP_FILTER,
      useClass: DomainErrorFilter,
    },
  ],
})
export class AppModule {}
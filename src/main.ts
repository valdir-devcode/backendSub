// src/main.ts
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());
  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
    credentials: true,
  });

  const port = process.env.PORT ?? 3000;
  const host = '127.0.0.1'; // 🔴 CRÍTICO: só localhost
  
  await app.listen(port, host);
  console.log(`Application running on ${host}:${port}`);
}
bootstrap();
// src/application/user/dto/user.output.dto.ts
export class UserOutputDTO {
  id: string;
  username: string;
  nomeGlobal: string;
  role: 'USER' | 'ADMIN';
  createdAt: Date;
}

export type UserId = string;
export type Role = 'USER' | 'ADMIN';

export class User {
  constructor(
    public readonly id: UserId,
    public username: string,
    public nomeGlobal: string,
    public passwordHash: string,
    public role: Role,
    public createdAt: Date,
    public updatedAt: Date
  ) {}

  static create(
    username: string,
    nomeGlobal: string,
    passwordHash: string
  ): User {
    const id = crypto.randomUUID(); // ou outra estratégia
    const now = new Date();
    return new User(id, username, nomeGlobal, passwordHash, 'USER', now, now);
  }

  static reconstitute(
    id: UserId,
    username: string,
    nomeGlobal: string,
    passwordHash: string,
    role: Role,
    createdAt: Date,
    updatedAt: Date
  ): User {
    return new User(id, username, nomeGlobal, passwordHash, role, createdAt, updatedAt);
  }
  
  changeNomeGlobal(newNomeGlobal: string): void {
    this.nomeGlobal = newNomeGlobal;
    this.updatedAt = new Date();
  }

  changePassword(newPasswordHash: string): void {
    this.passwordHash = newPasswordHash;
    this.updatedAt = new Date();
  }

  promoteToAdmin(): void {
    this.role = 'ADMIN';
    this.updatedAt = new Date();
  }

  demoteToUser(): void {
    this.role = 'USER';
    this.updatedAt = new Date();
  }
}
// src/domain/services/TokenProvider.ts
export abstract class TokenProvider {
  abstract generate<T extends object>(payload: T, options?: { expiresIn?: string | number }): Promise<string>;
  abstract verify<T extends object>(token: string): Promise<T>;
}
export interface TokenProvider {
  generate<T extends object>(payload: T): Promise<string>;
  verify<T extends object>(token: string): Promise<T>;
}
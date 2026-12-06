export abstract class HashProvider {
  abstract hash(password: string): Promise<string>;
  abstract compare(password: string, hash: string): Promise<boolean>;
  
  abstract compareAgainstDummy(password: string): Promise<void>;
}
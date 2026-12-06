// src/infra/nest/register-use-case.ts
import 'reflect-metadata';
import { InjectionToken, Provider, Type } from '@nestjs/common';

export function registerUseCase<T>(
  UseCaseClass: Type<T>,
  injectOverride?: InjectionToken[]
): Provider {
  const paramTypes =
    injectOverride ??
    ((Reflect.getMetadata('design:paramtypes', UseCaseClass) ?? []) as InjectionToken[]);

  const hasInvalidToken = paramTypes.some(
    (token) =>
      token === undefined ||
      token === Object ||
      token === String ||
      token === Number ||
      token === Boolean
  );

  if (hasInvalidToken) {
    throw new Error(
      `Falha ao resolver dependências de ${UseCaseClass.name}. Verifique se os parâmetros usam abstract classes válidas e não há ciclo de imports.`
    );
  }

  return {
    provide: UseCaseClass,
    useFactory: (...deps: unknown[]) => new UseCaseClass(...deps),
    inject: paramTypes,
  };
}
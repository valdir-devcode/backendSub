// src/infra/nest/decorators/CurrentUser.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserOutputDTO } from '../../../application/user/dto/UserOutputDTO.js';

export const CurrentUser = createParamDecorator(
  (data: keyof UserOutputDTO | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as UserOutputDTO;
    return data ? user?.[data] : user;
  },
);
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

export const CurrentUser = createParamDecorator(
  (data: unknown, context: ExecutionContext) => {
    const ctx = GqlExecutionContext.create(context);
    const request = ctx.getContext().req;
    if (!request || !request.user) {
      console.error('CurrentUser: No user in request', { request: !!request, user: request?.user });
      return null;
    }
    return request.user;
  },
);

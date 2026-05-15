import { Context, Next } from 'koa';
import { logger } from '../utils/logger';

export class BusinessError extends Error {
  constructor(
    public statusCode: number,
    public code: number,
    message: string,
  ) {
    super(message);
    this.name = 'BusinessError';
  }
}

export async function errorHandler(ctx: Context, next: Next): Promise<void> {
  try {
    await next();
  } catch (err: unknown) {
    const requestId = (ctx.state.requestId as string) ?? '-';
    if (err instanceof BusinessError) {
      ctx.status = err.statusCode;
      ctx.body = {
        code: err.code,
        message: err.message,
        requestId,
      };
      logger.warn('BusinessError', { code: err.code, message: err.message, requestId });
    } else {
      const e = err as Error;
      ctx.status = 500;
      ctx.body = {
        code: 50000,
        message: 'Internal Server Error',
        requestId,
      };
      logger.error('UnhandledError', { message: e.message, stack: e.stack, requestId });
    }
  }
}

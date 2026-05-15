import { Context, Next } from 'koa';
import { v4 as uuidv4 } from 'uuid';

export async function requestIdMiddleware(ctx: Context, next: Next): Promise<void> {
  const requestId = `req-${uuidv4().slice(0, 8)}`;
  ctx.state.requestId = requestId;
  ctx.set('X-Request-Id', requestId);
  await next();
}

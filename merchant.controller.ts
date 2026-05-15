import Koa from 'koa';
import bodyParser from 'koa-bodyparser';
import cors from '@koa/cors';
import { errorHandler } from './middlewares/error-handler';
import { requestIdMiddleware } from './middlewares/request-id';
import merchantRoutes from './routes/merchant';
import paymentRoutes from './routes/payment';
import wechatRoutes from './routes/wechat';
import { logger } from './utils/logger';

const app = new Koa();

// 中间件
app.use(cors({ origin: '*' }));
app.use(bodyParser());
app.use(requestIdMiddleware);
app.use(errorHandler);

// 请求日志
app.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  logger.info(`${ctx.method} ${ctx.url}`, {
    status: ctx.status,
    ms,
    requestId: ctx.state.requestId,
  });
});

// 路由
app.use(merchantRoutes.routes()).use(merchantRoutes.allowedMethods());
app.use(paymentRoutes.routes()).use(paymentRoutes.allowedMethods());
app.use(wechatRoutes.routes()).use(wechatRoutes.allowedMethods());

export default app;

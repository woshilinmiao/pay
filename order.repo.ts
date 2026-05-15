import { Context } from 'koa';
import { z } from 'zod';
import { paymentService } from '../services/payment.service';
import { orderService } from '../services/order.service';
import { BusinessError } from '../middlewares/error-handler';
import { logger } from '../utils/logger';

const createPaymentSchema = z.object({
  storeId: z.string().min(1),
  description: z.string().min(1),
  amount: z.number().positive(),
  payer: z.object({
    openid: z.string().min(1),
  }),
});

export const paymentController = {
  /** POST /api/payments/jsapi/create */
  async createJsapiPayment(ctx: Context): Promise<void> {
    const parsed = createPaymentSchema.safeParse(ctx.request.body);
    if (!parsed.success) {
      throw new BusinessError(400, 10001, 'invalid params: ' + parsed.error.message);
    }

    const result = await paymentService.createJsapiPayment(parsed.data);

    logger.info('JSAPI payment created', { orderNo: result.orderNo });

    ctx.body = {
      code: 0,
      message: 'ok',
      data: result,
    };
  },

  /** GET /api/payments/:orderNo/status */
  async queryStatus(ctx: Context): Promise<void> {
    const { orderNo } = ctx.params;
    if (!orderNo) {
      throw new BusinessError(400, 10001, 'missing orderNo');
    }

    const order = orderService.getOrder(orderNo);

    ctx.body = {
      code: 0,
      message: 'ok',
      data: {
        orderNo: order.orderNo,
        status: order.status,
        paidAt: order.paidAt ?? null,
      },
    };
  },

  /** GET /api/payments/orders/recent */
  async listRecentOrders(ctx: Context): Promise<void> {
    const orders = orderService.listRecent();

    ctx.body = {
      code: 0,
      message: 'ok',
      data: orders,
    };
  },
};

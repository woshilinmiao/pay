import { Context } from 'koa';
import { z } from 'zod';
import { config } from '../config/env';
import { BusinessError } from '../middlewares/error-handler';
import { logger } from '../utils/logger';

const qrcodeSchema = z.object({
  storeId: z.string().min(1),
  amount: z.number().positive().optional(),
  subject: z.string().min(1).optional(),
});

export const merchantController = {
  /** POST /api/merchant/qrcode - 生成收款二维码内容 */
  async createQrCode(ctx: Context): Promise<void> {
    const parsed = qrcodeSchema.safeParse(ctx.request.body);
    if (!parsed.success) {
      throw new BusinessError(400, 10001, 'invalid params: ' + parsed.error.message);
    }

    const { storeId, amount, subject } = parsed.data;

    const params = new URLSearchParams();
    params.set('storeId', storeId);
    if (amount !== undefined) params.set('amount', String(amount));
    if (subject) params.set('subject', subject);

    const payUrl = `${config.frontendBaseUrl}/pay?${params.toString()}`;

    logger.info('QR code generated', { storeId, payUrl });

    ctx.body = {
      code: 0,
      message: 'ok',
      data: { payUrl },
    };
  },
};

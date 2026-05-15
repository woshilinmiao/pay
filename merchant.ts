import { Context } from 'koa';
import { wechatMockService } from '../services/wechat-mock.service';
import { orderService } from '../services/order.service';
import { signService } from '../services/sign.service';
import { WechatPayNotifyBody } from '../types/payment';
import { logger } from '../utils/logger';

export const wechatController = {
  /** POST /api/wechat/pay/notify - 微信支付结果通知（Mock） */
  async payNotify(ctx: Context): Promise<void> {
    const body = ctx.request.body as WechatPayNotifyBody;

    logger.info('[PayNotify] Received', {
      id: body.id,
      event_type: body.event_type,
      summary: body.summary,
    });

    // 1. 模拟验签（真实场景需用微信平台证书验签请求头签名）
    logger.info('[PayNotify] Mock verify signature - pass');

    // 2. 判断事件类型
    if (body.event_type !== 'TRANSACTION.SUCCESS') {
      logger.warn('[PayNotify] Non-success event', { event_type: body.event_type });
      // 即使失败也返回 SUCCESS 以避免微信重试（演示用）
      ctx.body = { code: 'SUCCESS', message: '成功' };
      return;
    }

    // 3. 模拟解密 resource
    const transaction = wechatMockService.decryptResource(body.resource.ciphertext);
    if (!transaction) {
      logger.error('[PayNotify] Decrypt failed, ciphertext not found');
      ctx.status = 500;
      ctx.body = { code: 'FAIL', message: '解密失败' };
      return;
    }

    logger.info('[PayNotify] Decrypted transaction', {
      out_trade_no: transaction.out_trade_no,
      trade_state: transaction.trade_state,
      total: transaction.amount.total,
    });

    // 4. 幂等更新订单状态
    if (transaction.trade_state === 'SUCCESS') {
      const ok = orderService.markPaid(transaction.out_trade_no, transaction.success_time);
      if (ok) {
        logger.info('[PayNotify] Order marked as PAID', { orderNo: transaction.out_trade_no });
      }
    } else {
      orderService.markFailed(transaction.out_trade_no);
    }

    // 5. 返回成功应答
    ctx.body = { code: 'SUCCESS', message: '成功' };
  },
};

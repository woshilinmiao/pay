import Router from '@koa/router';
import { wechatController } from '../controllers/wechat.controller';

const router = new Router({ prefix: '/api/wechat' });

router.post('/pay/notify', wechatController.payNotify);

export default router;

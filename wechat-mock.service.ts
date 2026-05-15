import Router from '@koa/router';
import { merchantController } from '../controllers/merchant.controller';

const router = new Router({ prefix: '/api/merchant' });

router.post('/qrcode', merchantController.createQrCode);

export default router;

import Router from '@koa/router';
import { paymentController } from '../controllers/payment.controller';

const router = new Router({ prefix: '/api/payments' });

router.post('/jsapi/create', paymentController.createJsapiPayment);
router.get('/orders/recent', paymentController.listRecentOrders);
router.get('/:orderNo/status', paymentController.queryStatus);

export default router;

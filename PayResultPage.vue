import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'merchant',
      component: () => import('../views/MerchantPage.vue'),
    },
    {
      path: '/pay',
      name: 'pay',
      component: () => import('../views/CustomerPayPage.vue'),
    },
    {
      path: '/result',
      name: 'result',
      component: () => import('../views/PayResultPage.vue'),
    },
  ],
});

export default router;

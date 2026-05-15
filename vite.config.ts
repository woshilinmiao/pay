import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { OrderEntity } from '../types/payment';
import { listRecentOrders } from '../api/payment';

export const useOrderStore = defineStore('order', () => {
  const orders = ref<OrderEntity[]>([]);
  const loading = ref(false);

  async function fetchOrders() {
    loading.value = true;
    try {
      orders.value = await listRecentOrders();
    } catch (e) {
      console.error('fetchOrders failed', e);
    } finally {
      loading.value = false;
    }
  }

  return { orders, loading, fetchOrders };
});

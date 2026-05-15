<template>
  <div class="order-status-list">
    <h3>最近订单</h3>
    <div v-if="loading" class="loading">加载中...</div>
    <div v-else-if="orders.length === 0" class="empty">暂无订单</div>
    <table v-else>
      <thead>
        <tr>
          <th>订单号</th>
          <th>金额</th>
          <th>状态</th>
          <th>创建时间</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="order in orders" :key="order.orderNo">
          <td>{{ order.orderNo }}</td>
          <td>¥{{ (order.amountFen / 100).toFixed(2) }}</td>
          <td>
            <span :class="'status-' + order.status.toLowerCase()">{{ statusText(order.status) }}</span>
          </td>
          <td>{{ formatTime(order.createdAt) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import type { OrderEntity, OrderStatus } from '../types/payment';

defineProps<{
  orders: OrderEntity[];
  loading: boolean;
}>();

function statusText(s: OrderStatus): string {
  const map: Record<OrderStatus, string> = {
    PENDING: '待支付',
    PAID: '已支付',
    FAILED: '失败',
    CLOSED: '已关闭',
  };
  return map[s] ?? s;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString('zh-CN');
}
</script>

<style scoped>
.order-status-list {
  margin-top: 20px;
}
.order-status-list h3 {
  margin-bottom: 8px;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}
th, td {
  padding: 8px 12px;
  border: 1px solid #eee;
  text-align: left;
}
th {
  background: #f9f9f9;
}
.status-paid { color: #52c41a; font-weight: bold; }
.status-pending { color: #faad14; }
.status-failed { color: #f5222d; }
.status-closed { color: #999; }
.loading, .empty {
  color: #999;
  padding: 16px 0;
}
</style>

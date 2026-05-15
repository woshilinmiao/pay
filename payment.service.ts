import { OrderEntity, OrderStatus } from '../types/payment';

/** 内存存储 - 面试演示版 */
const orders = new Map<string, OrderEntity>();

export const orderRepo = {
  save(order: OrderEntity): void {
    orders.set(order.orderNo, { ...order });
  },

  findByOrderNo(orderNo: string): OrderEntity | undefined {
    const o = orders.get(orderNo);
    return o ? { ...o } : undefined;
  },

  updateStatus(orderNo: string, status: OrderStatus, paidAt?: string): boolean {
    const o = orders.get(orderNo);
    if (!o) return false;
    o.status = status;
    if (paidAt) o.paidAt = paidAt;
    orders.set(orderNo, o);
    return true;
  },

  setPrepayId(orderNo: string, prepayId: string): void {
    const o = orders.get(orderNo);
    if (o) {
      o.prepayId = prepayId;
      orders.set(orderNo, o);
    }
  },

  /** 获取最近订单列表（按创建时间倒序） */
  listRecent(limit = 20): OrderEntity[] {
    return Array.from(orders.values())
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit)
      .map((o) => ({ ...o }));
  },
};

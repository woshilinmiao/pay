import http from './http';
import type {
  QrCodeRequest,
  QrCodeResponse,
  CreatePaymentRequest,
  CreatePaymentResponse,
  OrderStatusResponse,
  OrderEntity,
  ApiResponse,
} from '../types/payment';

export async function createMerchantQrCode(payload: QrCodeRequest): Promise<QrCodeResponse> {
  const res = await http.post<ApiResponse<QrCodeResponse>>('/merchant/qrcode', payload);
  return res.data.data!;
}

export async function createJsapiPayment(payload: CreatePaymentRequest): Promise<CreatePaymentResponse> {
  const res = await http.post<ApiResponse<CreatePaymentResponse>>('/payments/jsapi/create', payload);
  return res.data.data!;
}

export async function queryOrderStatus(orderNo: string): Promise<OrderStatusResponse> {
  const res = await http.get<ApiResponse<OrderStatusResponse>>(`/payments/${encodeURIComponent(orderNo)}/status`);
  return res.data.data!;
}

export async function listRecentOrders(): Promise<OrderEntity[]> {
  const res = await http.get<ApiResponse<OrderEntity[]>>('/payments/orders/recent');
  return res.data.data!;
}

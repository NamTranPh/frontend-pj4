import { fetchClient, type PageResult } from '../../../api/fetchClient';
import { PaymentOrderResult } from '../types/payment.types';

export const paymentService = {
  async createOrder(planSlug: string): Promise<PaymentOrderResult> {
    return fetchClient.post<PaymentOrderResult>(
      '/payments/create-order',
      { planSlug }
    );
  },

  async getStatus(transactionCode: string): Promise<PaymentOrderResult> {
    return fetchClient.get<PaymentOrderResult>(
      `/payments/${encodeURIComponent(transactionCode)}/status`
    );
  },

  async syncStatus(transactionCode: string): Promise<PaymentOrderResult> {
    return fetchClient.post<PaymentOrderResult>(
      `/payments/${encodeURIComponent(transactionCode)}/sync`
    );
  },

  async cancel(transactionCode: string): Promise<PaymentOrderResult> {
    return fetchClient.post<PaymentOrderResult>(
      `/payments/${encodeURIComponent(transactionCode)}/cancel`
    );
  },

  async getMyOrders(page = 1, limit = 10, signal?: AbortSignal): Promise<{
    orders: PaymentOrderResult[];
    total: number;
    totalPages: number;
  }> {
    const response = await fetchClient.get<PageResult<PaymentOrderResult>>(
      '/payments/my-orders',
      { page, limit, sortBy: 'createdAt', sortDir: 'desc' },
      { signal }
    );
    const orders = response.items ?? [];
    return {
      orders,
      total: response.totalItems ?? orders.length,
      totalPages: response.totalPages ?? 1,
    };
  },
};

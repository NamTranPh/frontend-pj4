import { fetchClient, type PageResult } from "../../../api/fetchClient";
import type { PaymentOrderResult } from "../types/payment.types";

export type RefundStatus =
  | "REQUESTED"
  | "COMPLETED"
  | "REJECTED";
export interface RefundRequestPayload {
  paymentOrderId: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  reason: string;
}
export interface RefundResult {
  id: string;
  paymentOrderId: string;
  userId: string;
  amount: number;
  planName: string;
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  status: RefundStatus;
  reason: string;
  adminNote?: string;
  refundTransactionCode?: string;
  requestedAt: string;
  processedAt?: string;
  createdAt: string;
}
export interface MyRefundPage {
  refunds: RefundResult[];
  total: number;
  totalPages: number;
}

export const paymentService = {
  async createOrder(planSlug: string): Promise<PaymentOrderResult> {
    return fetchClient.post<PaymentOrderResult>("/payments/create-order", {
      planSlug,
    });
  },
  async getStatus(transactionCode: string): Promise<PaymentOrderResult> {
    return fetchClient.get<PaymentOrderResult>(
      `/payments/${encodeURIComponent(transactionCode)}/status`,
    );
  },
  async syncStatus(transactionCode: string): Promise<PaymentOrderResult> {
    return fetchClient.post<PaymentOrderResult>(
      `/payments/${encodeURIComponent(transactionCode)}/sync`,
    );
  },
  async cancel(transactionCode: string): Promise<PaymentOrderResult> {
    return fetchClient.post<PaymentOrderResult>(
      `/payments/${encodeURIComponent(transactionCode)}/cancel`,
    );
  },
  async getMyOrders(
    page = 1,
    limit = 10,
    signal?: AbortSignal,
  ): Promise<{
    orders: PaymentOrderResult[];
    total: number;
    totalPages: number;
  }> {
    const response = await fetchClient.get<PageResult<PaymentOrderResult>>(
      "/payments/my-orders",
      { page, limit, sortBy: "createdAt", sortDir: "desc" },
      { signal },
    );
    const orders = response.items ?? [];
    return {
      orders,
      total: response.totalItems ?? orders.length,
      totalPages: response.totalPages ?? 1,
    };
  },
  async requestRefund(payload: RefundRequestPayload): Promise<RefundResult> {
    return fetchClient.post<RefundResult>("/me/refunds", payload);
  },
  async getMyRefunds(
    page = 1,
    limit = 10,
    signal?: AbortSignal,
  ): Promise<MyRefundPage> {
    const response = await fetchClient.get<PageResult<RefundResult>>(
      "/me/refunds",
      { page, limit, sortBy: "createdAt", sortDir: "desc" },
      { signal },
    );
    const refunds = response.items ?? [];
    return {
      refunds,
      total: response.totalItems ?? refunds.length,
      totalPages: response.totalPages ?? 1,
    };
  },
  async getMyRefund(id: string, signal?: AbortSignal): Promise<RefundResult> {
    return fetchClient.get<RefundResult>(
      `/me/refunds/${encodeURIComponent(id)}`,
      undefined,
      { signal },
    );
  },
};

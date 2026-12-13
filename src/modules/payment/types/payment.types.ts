export type PaymentOrderStatus =
  | 'PENDING'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED'
  | 'REFUNDED';

export type PaymentGateway = 'VNPAY' | 'MOMO' | 'PAYOS';

export interface PaymentOrderResult {
  id: string;
  userId: string;
  membershipPlanId: string;
  planName: string;
  price: number;
  durationDays: number;
  gateway: PaymentGateway;
  status: PaymentOrderStatus;
  transactionCode: string;
  gatewayTransactionId: string | null;
  checkoutUrl: string | null;
  failureReason: string | null;
  requestedAt: string;
  completedAt: string | null;
  failedAt: string | null;
  cancelledAt: string | null;
  refundedAt: string | null;
  refundedAmount: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentRequest {
  planSlug: string;
}

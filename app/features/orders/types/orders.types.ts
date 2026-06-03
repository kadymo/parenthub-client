export type OrderStatus =
  | 'AWAITING_PAYMENT'
  | 'PAID'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'REVIEWED';

export type PaymentMethod = 'CREDIT_CARD' | 'PIX';

export interface OrderDetail {
  id: string;
  offerId?: string;
  listingId?: string;
  listingTitle?: string;
  listingDescription?: string;
  buyerId?: string;
  buyerName?: string;
  sellerId?: string;
  sellerName?: string;
  sellerPicture?: string;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod?: PaymentMethod;
  paidAmount?: number;
  paidAt?: string;
  createdAt: string;
}

export interface PayOrderRequest {
  paymentMethod: PaymentMethod;
}

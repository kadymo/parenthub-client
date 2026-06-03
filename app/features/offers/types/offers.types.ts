export type OfferStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';

export interface Offer {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPricingModel: 'FIXED' | 'HOURLY';
  buyerId: string;
  buyerName: string;
  offeredPrice: number;
  message?: string;
  status: OfferStatus;
  createdAt: string;
  rejectionReason?: string;
}

export type OrderStatus = 'AWAITING_PAYMENT' | 'PAID' | 'CANCELLED' | 'COMPLETED' | 'REVIEWED';

export interface Order {
  id: string;
  offerId: string;
  buyerId: string;
  buyerName?: string;
  sellerId: string;
  sellerName?: string;
  listingId: string;
  listingTitle?: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
}

export interface AcceptOfferResponse {
  offer: Offer;
  order: Order;
  rejectedOffers: string[]; // IDs of other offers that were automatically rejected
}

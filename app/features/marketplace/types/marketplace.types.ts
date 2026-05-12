export type ServiceCategory =
  | 'MENTORSHIP'
  | 'ACCOMPANIMENT'
  | 'EMOTIONAL_SUPPORT'
  | 'ADVICE'
  | 'PRACTICAL_SKILLS';

export interface ServiceListing {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerPicture?: string;
  title: string;
  description: string;
  category: ServiceCategory;
  pricePerHour: number;
  rating: number;
  reviewsCount: number;
  location?: string;
  isOnline: boolean;
}

export interface Offer {
  id: string;
  listingId: string;
  buyerId: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED';
  scheduledDate: string;
  totalPrice: number;
  message?: string;
}

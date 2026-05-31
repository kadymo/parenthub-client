import type { Offer } from '../types/offers.types';

export const MOCK_OFFERS: Offer[] = [
  {
    id: '1',
    listingId: 'listing-1',
    listingTitle: 'Premium Mentorship',
    listingPricingModel: 'HOURLY',
    buyerId: 'buyer-1',
    buyerName: 'Alice Johnson',
    offeredPrice: 150,
    message: 'I would love to learn from you!',
    status: 'PENDING',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
  },
  {
    id: '2',
    listingId: 'listing-1',
    listingTitle: 'Premium Mentorship',
    listingPricingModel: 'HOURLY',
    buyerId: 'buyer-2',
    buyerName: 'Bob Smith',
    offeredPrice: 140,
    message: 'Available on weekends?',
    status: 'PENDING',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
  },
  {
    id: '3',
    listingId: 'listing-2',
    listingTitle: 'Code Review Session',
    listingPricingModel: 'FIXED',
    buyerId: 'buyer-3',
    buyerName: 'Charlie Brown',
    offeredPrice: 50,
    status: 'ACCEPTED',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
  },
  {
    id: '4',
    listingId: 'listing-3',
    listingTitle: 'Architecture Consulting',
    listingPricingModel: 'HOURLY',
    buyerId: 'buyer-4',
    buyerName: 'Diana Prince',
    offeredPrice: 200,
    status: 'REJECTED',
    rejectionReason: 'Already fully booked for this month.',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(), // 2 days ago
  },
];

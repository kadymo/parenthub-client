import type { Offer, OfferStatus, AcceptOfferResponse, Order } from '../types/offers.types';
import { MOCK_OFFERS } from '../mocks/offers.mock';

class OffersService {
  private offers: Offer[] = JSON.parse(JSON.stringify(MOCK_OFFERS));

  async getReceivedOffers(status?: OfferStatus): Promise<Offer[]> {
    if (status) {
      return this.offers.filter((o) => o.status === status);
    }
    return [...this.offers];
  }

  reset(): void {
    this.offers = JSON.parse(JSON.stringify(MOCK_OFFERS));
  }

  async acceptOffer(offerId: string): Promise<AcceptOfferResponse> {
    const offerIndex = this.offers.findIndex((o) => o.id === offerId);
    if (offerIndex === -1) {
      throw new Error('Offer not found');
    }

    const offer = this.offers[offerIndex];
    if (offer.status !== 'PENDING') {
      throw new Error('Only pending offers can be accepted');
    }

    // Update accepted offer
    const updatedOffer: Offer = { ...offer, status: 'ACCEPTED' };
    this.offers[offerIndex] = updatedOffer;

    // Reject other pending offers for the same listing
    const rejectedOfferIds: string[] = [];
    this.offers = this.offers.map((o) => {
      if (o.listingId === offer.listingId && o.id !== offer.id && o.status === 'PENDING') {
        rejectedOfferIds.push(o.id);
        return { ...o, status: 'REJECTED', rejectionReason: 'Another offer was accepted' };
      }
      return o;
    });

    // Create order
    const order: Order = {
      id: `order-${Math.random().toString(36).substr(2, 9)}`,
      offerId: offer.id,
      buyerId: offer.buyerId,
      sellerId: 'current-seller-id', // Mocked
      listingId: offer.listingId,
      totalAmount: offer.offeredPrice,
      status: 'AWAITING_PAYMENT',
      createdAt: new Date().toISOString(),
    };

    return {
      offer: updatedOffer,
      order,
      rejectedOffers: rejectedOfferIds,
    };
  }

  async rejectOffer(offerId: string, reason?: string): Promise<Offer> {
    const offerIndex = this.offers.findIndex((o) => o.id === offerId);
    if (offerIndex === -1) {
      throw new Error('Offer not found');
    }

    const offer = this.offers[offerIndex];
    if (offer.status !== 'PENDING') {
      throw new Error('Only pending offers can be rejected');
    }

    if (reason && reason.length > 500) {
      throw new Error('Rejection reason exceeds 500 characters');
    }

    const updatedOffer: Offer = {
      ...offer,
      status: 'REJECTED',
      rejectionReason: reason || 'Declined by seller',
    };
    
    this.offers[offerIndex] = updatedOffer;
    return updatedOffer;
  }
}

export const offersService = new OffersService();

import api from '@/services/api/api.service';
import type { Offer, OfferStatus } from '../types/offers.types';

class OffersService {
  async getReceivedOffers(
    token: string,
    status?: OfferStatus
  ): Promise<Offer[]> {
    const queryParams = status ? `?status=${status}` : '';
    return api.get<Offer[]>(`/offers/received${queryParams}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getSentOffers(token: string): Promise<Offer[]> {
    return api.get<Offer[]>('/offers/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async acceptOffer(token: string, offerId: string): Promise<void> {
    return api.put<void>(
      `/offers/${offerId}/accept`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  async rejectOffer(
    token: string,
    offerId: string,
    reason?: string
  ): Promise<void> {
    return api.put<void>(
      `/offers/${offerId}/reject`,
      { reason },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  async cancelOffer(token: string, offerId: string): Promise<void> {
    return api.delete<void>(`/offers/${offerId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
}

export const offersService = new OffersService();
export default offersService;

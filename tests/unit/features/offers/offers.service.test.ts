import { expect, it, describe, beforeEach } from '@jest/globals';
import { offersService } from '@/features/offers/services/offers.service';
import { MOCK_OFFERS } from '@/features/offers/mocks/offers.mock';

describe('OffersService', () => {
  beforeEach(() => {
    offersService.reset();
  });

  it('should return all offers', async () => {
    const offers = await offersService.getReceivedOffers();
    expect(offers.length).toBeGreaterThan(0);
    expect(offers).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: '1' })
    ]));
  });

  it('should filter offers by status', async () => {
    const pendingOffers = await offersService.getReceivedOffers('PENDING');
    expect(pendingOffers.every(o => o.status === 'PENDING')).toBe(true);
  });

  it('should accept a pending offer and reject others for the same listing', async () => {
    // Offer 1 and 2 are for listing-1 and are PENDING
    const result = await offersService.acceptOffer('1');
    
    expect(result.offer.status).toBe('ACCEPTED');
    expect(result.order).toBeDefined();
    expect(result.order.offerId).toBe('1');
    expect(result.rejectedOffers).toContain('2');

    const updatedOffers = await offersService.getReceivedOffers();
    const offer2 = updatedOffers.find(o => o.id === '2');
    expect(offer2?.status).toBe('REJECTED');
    expect(offer2?.rejectionReason).toBe('Another offer was accepted');
  });

  it('should throw error when accepting a non-pending offer', async () => {
    await expect(offersService.acceptOffer('3')).rejects.toThrow('Only pending offers can be accepted');
  });

  it('should reject a pending offer with a reason', async () => {
    const reason = 'Not enough money';
    const rejectedOffer = await offersService.rejectOffer('2', reason);
    
    expect(rejectedOffer.status).toBe('REJECTED');
    expect(rejectedOffer.rejectionReason).toBe(reason);
  });

  it('should throw error when rejection reason is too long', async () => {
    const longReason = 'a'.repeat(501);
    await expect(offersService.rejectOffer('1', longReason)).rejects.toThrow('Rejection reason exceeds 500 characters');
  });
});

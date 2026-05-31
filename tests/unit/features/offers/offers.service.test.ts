import { expect, it, describe, beforeEach, jest } from '@jest/globals';
import { offersService } from '@/features/offers/services/offers.service';
import api from '@/services/api/api.service';

describe('OffersService', () => {
  const mockToken = 'test-token';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should call getReceivedOffers API', async () => {
    const mockOffers = [{ id: '1', status: 'PENDING' }];
    const spy = jest.spyOn(api, 'get').mockResolvedValue(mockOffers);

    const offers = await offersService.getReceivedOffers(mockToken);

    expect(spy).toHaveBeenCalledWith('/offers/received', {
      headers: { Authorization: `Bearer ${mockToken}` },
    });
    expect(offers).toEqual(mockOffers);
    spy.mockRestore();
  });

  it('should call getReceivedOffers API with status filter', async () => {
    const spy = jest.spyOn(api, 'get').mockResolvedValue([]);

    await offersService.getReceivedOffers(mockToken, 'PENDING');

    expect(spy).toHaveBeenCalledWith('/offers/received?status=PENDING', {
      headers: { Authorization: `Bearer ${mockToken}` },
    });
    spy.mockRestore();
  });

  it('should call acceptOffer API', async () => {
    const spy = jest.spyOn(api, 'put').mockResolvedValue(undefined);

    await offersService.acceptOffer(mockToken, '1');

    expect(spy).toHaveBeenCalledWith(
      '/offers/1/accept',
      {},
      {
        headers: { Authorization: `Bearer ${mockToken}` },
      }
    );
    spy.mockRestore();
  });

  it('should call rejectOffer API with reason', async () => {
    const reason = 'Price too low';
    const spy = jest.spyOn(api, 'put').mockResolvedValue(undefined);

    await offersService.rejectOffer(mockToken, '1', reason);

    expect(spy).toHaveBeenCalledWith(
      '/offers/1/reject',
      { reason },
      {
        headers: { Authorization: `Bearer ${mockToken}` },
      }
    );
    spy.mockRestore();
  });
});

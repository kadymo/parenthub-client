import { expect, it, describe, beforeEach, jest } from '@jest/globals';
import { ordersService } from '@/features/orders/services/orders.service';
import api from '@/services/api/api.service';

describe('OrdersService', () => {
  const mockToken = 'test-token';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should call getOrderById API', async () => {
    const mockOrder = { id: 'order-1', status: 'AWAITING_PAYMENT' };
    const spy = jest.spyOn(api, 'get').mockResolvedValue(mockOrder);

    const order = await ordersService.getOrderById(mockToken, 'order-1');

    expect(spy).toHaveBeenCalledWith('/orders/order-1', {
      headers: { Authorization: `Bearer ${mockToken}` },
    });
    expect(order).toEqual(mockOrder);
    spy.mockRestore();
  });

  it('should call payOrder API with payment method', async () => {
    const mockOrder = { id: 'order-1', status: 'PAID' };
    const spy = jest.spyOn(api, 'post').mockResolvedValue(mockOrder);

    const order = await ordersService.payOrder(mockToken, 'order-1', 'PIX');

    expect(spy).toHaveBeenCalledWith(
      '/orders/order-1/pay',
      { paymentMethod: 'PIX' },
      { headers: { Authorization: `Bearer ${mockToken}` } }
    );
    expect(order).toEqual(mockOrder);
    spy.mockRestore();
  });

  it('should call getMyOrders API', async () => {
    const spy = jest.spyOn(api, 'get').mockResolvedValue([]);

    await ordersService.getMyOrders(mockToken);

    expect(spy).toHaveBeenCalledWith('/orders/me', {
      headers: { Authorization: `Bearer ${mockToken}` },
    });
    spy.mockRestore();
  });
});

import api from '../api/api.service';
import type { Order } from '../../features/offers/types/offers.types';
import type { PaginatedResponse } from '../listing/listing.service';

class OrdersService {
  async getMyOrders(
    token: string,
    page = 0,
    size = 10
  ): Promise<PaginatedResponse<Order>> {
    return api.get<PaginatedResponse<Order>>(
      `/orders/me?page=${page}&size=${size}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  async getReceivedOrders(
    token: string,
    page = 0,
    size = 10
  ): Promise<PaginatedResponse<Order>> {
    return api.get<PaginatedResponse<Order>>(
      `/orders/received?page=${page}&size=${size}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  async completeOrder(orderId: string, token: string): Promise<void> {
    return api.post<void>(
      `/orders/${orderId}/complete`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }
}

export const ordersService = new OrdersService();
export default ordersService;

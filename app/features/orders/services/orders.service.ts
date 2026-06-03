import api from '@/services/api/api.service';
import type { OrderDetail, PaymentMethod } from '../types/orders.types';

class OrdersService {
  async getOrderById(token: string, orderId: string): Promise<OrderDetail> {
    return api.get<OrderDetail>(`/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getMyOrders(token: string): Promise<OrderDetail[]> {
    return api.get<OrderDetail[]>('/orders/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getReceivedOrders(token: string): Promise<OrderDetail[]> {
    return api.get<OrderDetail[]>('/orders/received', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async completeOrder(orderId: string, token: string): Promise<void> {
    return api.post<void>(
      `/orders/${orderId}/complete`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
  }

  async payOrder(
    token: string,
    orderId: string,
    paymentMethod: PaymentMethod
  ): Promise<OrderDetail> {
    return api.post<OrderDetail>(
      `/orders/${orderId}/pay`,
      { paymentMethod },
      { headers: { Authorization: `Bearer ${token}` } }
    );
  }
}

export const ordersService = new OrdersService();
export default ordersService;

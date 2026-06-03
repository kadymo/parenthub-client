import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/auth/auth.context';
import { ordersService } from '../services/orders.service';
import type { OrderDetail } from '../types/orders.types';

export const useMyOrders = () => {
  const { getToken } = useAuth();
  const [orders, setOrders] = useState<OrderDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const data = await ordersService.getMyOrders(token);
      setOrders(data);
      setError(null);
    } catch {
      setError('Não foi possível carregar seus pedidos.');
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      if (isMounted) {
        await fetchOrders();
      }
    };
    void load();
    return () => {
      isMounted = false;
    };
  }, [fetchOrders]);

  return { orders, loading, error, refresh: fetchOrders };
};

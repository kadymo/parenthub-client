import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/auth/auth.context';
import { ordersService } from '../services/orders.service';
import type { OrderDetail, PaymentMethod } from '../types/orders.types';

export const useOrderPayment = (orderId: string | undefined) => {
  const { getToken } = useAuth();
  const navigate = useNavigate();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('PIX');

  const loadOrder = useCallback(async () => {
    if (!orderId) return;
    setLoading(true);
    try {
      const token = await getToken();
      const data = await ordersService.getOrderById(token, orderId);
      setOrder(data);
      setError(null);
      if (data.status === 'PAID') {
        navigate(`/dashboard/orders/${orderId}/schedule`, { replace: true });
      }
    } catch {
      setError('Não foi possível carregar o pedido.');
    } finally {
      setLoading(false);
    }
  }, [getToken, navigate, orderId]);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      if (isMounted) {
        await loadOrder();
      }
    };
    void load();
    return () => {
      isMounted = false;
    };
  }, [loadOrder]);

  const handlePay = async () => {
    if (!orderId || paying) return;
    setPaying(true);
    setError(null);
    try {
      const token = await getToken();
      const paid = await ordersService.payOrder(token, orderId, selectedMethod);
      setOrder(paid);
      toast.success('Pagamento confirmado!');
      navigate(`/dashboard/orders/${orderId}/schedule`);
    } catch (err) {
      const message =
        (err as { message?: string })?.message ||
        'Falha ao processar pagamento.';
      setError(message);
      toast.error(message);
    } finally {
      setPaying(false);
    }
  };

  return {
    order,
    loading,
    paying,
    error,
    selectedMethod,
    setSelectedMethod,
    handlePay,
    reload: loadOrder,
  };
};

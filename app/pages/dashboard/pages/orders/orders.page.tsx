import React from 'react';
import { Link } from 'react-router';
import { FiClock, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { useMyOrders } from '@/features/orders/hooks/use-my-orders.hook';
import type { OrderDetail } from '@/features/orders/types/orders.types';
import { Skeleton } from '@/components/common/skeleton/skeleton.component';
import { cn } from '@/utils/cn';

const statusLabel: Record<string, string> = {
  AWAITING_PAYMENT: 'Aguardando pagamento',
  PAID: 'Pago',
  COMPLETED: 'Concluído',
  CANCELLED: 'Cancelado',
};

const statusStyle: Record<string, string> = {
  AWAITING_PAYMENT: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  PAID: 'bg-green-500/20 text-green-400 border-green-500/30',
  COMPLETED: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  CANCELLED: 'bg-surface-500/20 text-surface-400 border-surface-500/30',
};

const OrderRow: React.FC<{ order: OrderDetail }> = ({ order }) => (
  <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div className="min-w-0">
      <span
        className={cn(
          'px-3 py-1 rounded-full text-xs font-bold border',
          statusStyle[order.status] ?? statusStyle.CANCELLED
        )}
      >
        {statusLabel[order.status] ?? order.status}
      </span>
      <h3 className="text-lg font-bold text-white mt-2 truncate">
        {order.listingTitle || 'Serviço'}
      </h3>
      <p className="text-sm text-surface-400">{order.sellerName}</p>
      {order.paidAt && (
        <p className="text-xs text-surface-500 mt-1 flex items-center gap-1">
          <FiCheckCircle className="text-green-400" />
          Pago em {new Date(order.paidAt).toLocaleString('pt-BR')}
          {order.paymentMethod && ` · ${order.paymentMethod}`}
        </p>
      )}
    </div>
    <div className="flex items-center gap-4 flex-shrink-0">
      <div className="text-right">
        <div className="text-xl font-black text-primary">
          R${' '}
          {(order.paidAmount ?? order.totalAmount).toLocaleString('pt-BR', {
            minimumFractionDigits: 2,
          })}
        </div>
        <div className="text-xs text-surface-500 flex items-center gap-1 justify-end">
          <FiClock />
          {new Date(order.createdAt).toLocaleDateString('pt-BR')}
        </div>
      </div>
      {order.status === 'AWAITING_PAYMENT' && (
        <Link
          to={`/dashboard/orders/${order.id}/pay`}
          className="px-4 py-2 rounded-xl bg-primary text-secondary text-sm font-bold hover:opacity-90"
        >
          Pagar
        </Link>
      )}
      {order.status === 'PAID' && (
        <Link
          to={`/dashboard/orders/${order.id}/schedule`}
          className="px-4 py-2 rounded-xl bg-white/10 text-white text-sm font-bold hover:bg-white/20 border border-white/10"
        >
          Agendar
        </Link>
      )}
    </div>
  </div>
);

const OrdersPage: React.FC = () => {
  const { orders, loading, error } = useMyOrders();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-4xl font-black text-white mb-2 tracking-tight">
        MEUS <span className="text-primary">PEDIDOS</span>
      </h1>
      <p className="text-surface-400 mb-10">
        Histórico de pagamentos e pedidos aguardando confirmação.
      </p>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6 flex items-center gap-3">
          <FiAlertCircle />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 text-surface-400">
          <p>Nenhum pedido encontrado.</p>
          <Link
            to="/marketplace"
            className="text-primary font-bold mt-2 inline-block hover:underline"
          >
            Explorar marketplace
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;

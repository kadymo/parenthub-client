import React from 'react';
import { Link, useParams } from 'react-router';
import { FiCreditCard, FiArrowLeft, FiUser } from 'react-icons/fi';
import { SiPix } from 'react-icons/si';
import { useOrderPayment } from '@/features/orders/hooks/use-order-payment.hook';
import { Skeleton } from '@/components/common/skeleton/skeleton.component';
import { cn } from '@/utils/cn';

const PaymentPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const {
    order,
    loading,
    paying,
    error,
    selectedMethod,
    setSelectedMethod,
    handlePay,
  } = useOrderPayment(orderId);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 text-center text-surface-400">
        <p>{error || 'Pedido não encontrado.'}</p>
        <Link
          to="/dashboard/orders"
          className="inline-block mt-4 text-primary hover:underline"
        >
          Voltar aos pedidos
        </Link>
      </div>
    );
  }

  if (order.status !== 'AWAITING_PAYMENT') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 text-center">
        <p className="text-surface-400 mb-4">
          Este pedido não está aguardando pagamento.
        </p>
        <Link
          to="/dashboard/orders"
          className="text-primary font-bold hover:underline"
        >
          Ver histórico
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <Link
        to="/dashboard/orders"
        className="inline-flex items-center gap-2 text-surface-400 hover:text-white mb-8 text-sm font-semibold"
      >
        <FiArrowLeft />
        Voltar
      </Link>

      <h1 className="text-3xl font-black text-white mb-2">
        PAGAR <span className="text-primary">SERVIÇO</span>
      </h1>
      <p className="text-surface-400 mb-8">
        Escolha o método de pagamento simulado para garantir o serviço.
      </p>

      <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-6 mb-8">
        <h2 className="text-xl font-bold text-white mb-1">
          {order.listingTitle}
        </h2>
        {order.listingDescription && (
          <p className="text-surface-400 text-sm mb-4">
            {order.listingDescription}
          </p>
        )}

        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-surface-800 overflow-hidden flex-shrink-0">
            {order.sellerPicture ? (
              <img
                src={order.sellerPicture}
                alt={order.sellerName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-surface-400">
                <FiUser size={20} />
              </div>
            )}
          </div>
          <div>
            <p className="text-xs text-surface-500 uppercase tracking-wider">
              Vendedor
            </p>
            <p className="text-white font-semibold">{order.sellerName}</p>
          </div>
        </div>

        <div className="pt-4 border-t border-white/10 flex justify-between items-end">
          <span className="text-surface-400 text-sm">Valor acordado</span>
          <span className="text-3xl font-black text-primary">
            R${' '}
            {order.totalAmount.toLocaleString('pt-BR', {
              minimumFractionDigits: 2,
            })}
          </span>
        </div>
      </div>

      <p className="text-sm font-bold text-surface-300 mb-3 uppercase tracking-wider">
        Método de pagamento (simulado)
      </p>
      <div className="grid grid-cols-2 gap-4 mb-8">
        {(
          [
            { id: 'PIX' as const, label: 'PIX', icon: SiPix },
            { id: 'CREDIT_CARD' as const, label: 'Cartão', icon: FiCreditCard },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSelectedMethod(id)}
            className={cn(
              'flex flex-col items-center gap-2 p-6 rounded-2xl border transition-all',
              selectedMethod === id
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-white/10 bg-white/5 text-surface-400 hover:border-white/20'
            )}
          >
            <Icon size={28} />
            <span className="font-bold text-sm">{label}</span>
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6 text-sm">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={() => void handlePay()}
        disabled={paying}
        className="w-full py-4 rounded-2xl bg-primary text-secondary font-black text-lg hover:opacity-90 disabled:opacity-50 transition-all"
      >
        {paying ? 'Processando...' : 'Confirmar pagamento'}
      </button>
    </div>
  );
};

export default PaymentPage;

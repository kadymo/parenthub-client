import React, { useEffect, useState, startTransition } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { FiClock, FiCheckCircle, FiAlertCircle, FiStar, FiShoppingBag, FiMessageSquare } from 'react-icons/fi';
import { useAuth } from '@/context/auth/auth.context';
import { ordersService } from '@/features/orders/services/orders.service';
import { reviewsService } from '@/services/review/reviews.service';
import { conversationService } from '@/services/conversation/conversation.service';
import type { OrderDetail } from '@/features/orders/types/orders.types';
import { Skeleton } from '@/components/common/skeleton/skeleton.component';
import { cn } from '@/utils/cn';
import toast from 'react-hot-toast';

const statusLabel: Record<string, string> = {
  AWAITING_PAYMENT: 'Aguardando pagamento',
  PAID: 'Pago',
  COMPLETED: 'Concluído',
  REVIEWED: 'Avaliado',
  CANCELLED: 'Cancelado',
};

const statusStyle: Record<string, string> = {
  AWAITING_PAYMENT: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  PAID: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  COMPLETED: 'bg-green-500/20 text-green-400 border-green-500/30',
  REVIEWED: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  CANCELLED: 'bg-surface-500/20 text-surface-400 border-surface-500/30',
};

export default function OrdersPage() {
  const { getToken, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Use URL query parameters for tab state to support deep links
  const activeTab = searchParams.get('tab') === 'sales' ? 'sales' : 'purchases';
  
  const [orders, setOrders] = useState<OrderDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Review Modal State
  const [selectedOrder, setSelectedOrder] = useState<OrderDetail | null>(null);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const roles = (user?.role || []) as string[];
  const isSeller = roles.includes('SELLER');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const data =
        activeTab === 'purchases'
          ? await ordersService.getMyOrders(token)
          : await ordersService.getReceivedOrders(token);
      setOrders(data);
      setError(null);
    } catch {
      setError('Não foi possível carregar os pedidos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchOrders();
  }, [activeTab]);

  const handleTabChange = (tab: 'purchases' | 'sales') => {
    setSearchParams({ tab });
  };

  const handleCompleteOrder = async (orderId: string) => {
    try {
      const token = await getToken();
      await ordersService.completeOrder(orderId, token);
      toast.success('Serviço concluído com sucesso!');
      void fetchOrders();
    } catch (err) {
      console.error(err);
      toast.error('Erro ao concluir o serviço');
    }
  };

  const handleScheduleChat = async (listingId: string) => {
    try {
      const token = await getToken();
      const conv = await conversationService.createOrGetConversation({ listingId }, token);
      navigate('/dashboard/chats', {
        state: { activeConversationId: conv.id },
      });
    } catch (err) {
      console.error(err);
      toast.error('Não foi possível iniciar o chat para agendamento.');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    if (comment.trim().length < 10) {
      toast.error('O comentário deve ter no mínimo 10 caracteres');
      return;
    }
    if (comment.trim().length > 2000) {
      toast.error('O comentário deve ter no máximo 2000 caracteres');
      return;
    }

    try {
      setIsSubmitting(true);
      const token = await getToken();
      await reviewsService.createReview(selectedOrder.id, rating, comment, token);
      toast.success('Avaliação enviada com sucesso!');
      setSelectedOrder(null);
      setComment('');
      setRating(5);
      void fetchOrders();
    } catch (err) {
      console.error(err);
      toast.error('Erro ao enviar avaliação.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight">
            MEUS <span className="text-primary">PEDIDOS</span>
          </h1>
          <p className="text-surface-400">
            Acompanhe o status e histórico de seus pedidos e vendas.
          </p>
        </div>

        {isSeller && (
          <div className="flex bg-white/5 p-1.5 rounded-xl border border-white/10 self-start">
            <button
              onClick={() => startTransition(() => handleTabChange('purchases'))}
              className={cn(
                'px-4 py-2 text-xs font-semibold rounded-lg transition-all',
                activeTab === 'purchases'
                  ? 'bg-primary text-secondary'
                  : 'text-surface-400 hover:text-white'
              )}
            >
              Minhas Compras
            </button>
            <button
              onClick={() => startTransition(() => handleTabChange('sales'))}
              className={cn(
                'px-4 py-2 text-xs font-semibold rounded-lg transition-all',
                activeTab === 'sales'
                  ? 'bg-primary text-secondary'
                  : 'text-surface-400 hover:text-white'
              )}
            >
              Pedidos de clientes
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl flex items-center gap-3">
          <FiAlertCircle className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 bg-white/5 border border-white/10 rounded-3xl p-8 flex flex-col items-center justify-center">
          <FiShoppingBag className="w-12 h-12 text-surface-600 mb-4" />
          <h3 className="text-lg font-semibold text-white mb-1">Nenhum pedido encontrado</h3>
          <p className="text-sm text-surface-400 max-w-sm">
            Você ainda não possui pedidos nesta seção.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={cn(
                      'px-3 py-1 rounded-full text-xs font-bold border',
                      statusStyle[order.status] ?? statusStyle.CANCELLED
                    )}
                  >
                    {statusLabel[order.status] ?? order.status}
                  </span>
                  <h3 className="text-lg font-bold text-white truncate">
                    {order.listingTitle || 'Serviço'}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-surface-400">
                  <span>ID: {order.id.slice(0, 8)}</span>
                  <span>
                    {activeTab === 'purchases' ? 'Vendedor' : 'Comprador'}:{' '}
                    <strong className="text-white font-medium">
                      {activeTab === 'purchases' ? order.sellerName : order.buyerName}
                    </strong>
                  </span>
                  <span className="flex items-center gap-1">
                    <FiClock />
                    {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                {order.paidAt && (
                  <p className="text-xs text-surface-500 flex items-center gap-1">
                    <FiCheckCircle className="text-green-400" />
                    Pago em {new Date(order.paidAt).toLocaleString('pt-BR')}
                    {order.paymentMethod && ` · ${order.paymentMethod}`}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-4 flex-shrink-0 self-end sm:self-auto">
                <div className="text-right">
                  <div className="text-xl font-black text-primary">
                    R${' '}
                    {(order.paidAmount ?? order.totalAmount).toLocaleString('pt-BR', {
                      minimumFractionDigits: 2,
                    })}
                  </div>
                </div>

                {/* Buyer Actions */}
                {activeTab === 'purchases' && (
                  <div className="flex gap-2">
                    {order.status === 'AWAITING_PAYMENT' && (
                      <Link
                        to={`/dashboard/orders/${order.id}/pay`}
                        className="px-4 py-2 rounded-xl bg-primary text-secondary text-sm font-bold hover:opacity-90 transition-all"
                      >
                        Pagar
                      </Link>
                    )}
                    {order.status === 'PAID' && order.listingId && (
                      <button
                        onClick={() => handleScheduleChat(order.listingId!)}
                        className="px-4 py-2 rounded-xl bg-white/10 text-white text-sm font-bold hover:bg-white/20 border border-white/10 transition-all flex items-center gap-2"
                      >
                        <FiMessageSquare className="text-xs" /> Agendar
                      </button>
                    )}
                    {order.status === 'COMPLETED' && (
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-secondary text-sm font-bold transition-all flex items-center gap-1"
                      >
                        <FiStar className="text-xs fill-current" /> Avaliar
                      </button>
                    )}
                  </div>
                )}

                {/* Seller Actions */}
                {activeTab === 'sales' && (
                  <div className="flex gap-2">
                    {order.status === 'PAID' && (
                      <button
                        onClick={() => handleCompleteOrder(order.id)}
                        className="px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-bold transition-all flex items-center gap-2"
                      >
                        <FiCheckCircle className="text-xs" /> Concluir Serviço
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-content-center p-4">
          <div className="bg-surface-950 border border-white/10 p-6 rounded-3xl max-w-md w-full space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <FiStar className="text-amber-400" /> Avaliar Serviço
              </h2>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-surface-400 hover:text-white transition-all text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-surface-400">
              Sua avaliação ajudará outros compradores e o vendedor a melhorar o serviço.
            </p>

            <div className="p-3 bg-white/5 rounded-2xl border border-white/5 space-y-1">
              <span className="text-xs text-surface-500 font-medium">Serviço</span>
              <p className="text-sm font-bold text-white">{selectedOrder.listingTitle}</p>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs text-surface-400 font-semibold block">Nota</label>
                <div className="flex gap-2 justify-center py-2 bg-white/5 rounded-2xl border border-white/10">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = hoverRating !== null ? star <= hoverRating : star <= rating;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        className="text-3xl transition-transform hover:scale-110 duration-150"
                      >
                        <span className={active ? 'text-amber-400' : 'text-surface-700'}>
                          ★
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-surface-400 font-semibold block">
                  Comentário (Mín. 10 e Máx. 2000 caracteres)
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Escreva sua experiência detalhada com este serviço..."
                  rows={4}
                  required
                  className="w-full bg-surface-900 border border-white/10 rounded-2xl p-3 text-sm text-white placeholder-surface-500 focus:outline-none focus:border-amber-400 transition-all resize-none"
                />
                <div className="flex justify-between text-xs text-surface-500">
                  <span>{comment.length} caracteres</span>
                  <span>{comment.length >= 10 ? '✓ Válido' : 'Mínimo 10'}</span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm rounded-xl transition-all border border-white/5"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || comment.length < 10 || comment.length > 2000}
                  className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 disabled:hover:bg-amber-500 text-black font-bold text-sm rounded-xl transition-all"
                >
                  {isSubmitting ? 'Enviando...' : 'Enviar Avaliação'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

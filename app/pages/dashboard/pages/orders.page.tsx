import React, { useEffect, useState, startTransition } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import toast from 'react-hot-toast';
import { FiShoppingBag, FiCheckCircle, FiStar, FiFileText } from 'react-icons/fi';
import { ordersService } from '../../../services/order/orders.service';
import { reviewsService } from '../../../services/review/reviews.service';
import type { Order } from '../../../features/offers/types/offers.types';

export default function OrdersPage() {
  const { getAccessTokenSilently, user } = useAuth0();
  const [activeTab, setActiveTab] = useState<'purchases' | 'sales'>('purchases');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Review Modal State
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const roles = (user?.['https://opaleiros.xyz/roles'] as string[]) || [];
  const isSeller = roles.includes('SELLER');

  const fetchOrders = async (currentPage: number) => {
    try {
      setLoading(true);
      const token = await getAccessTokenSilently();
      const res =
        activeTab === 'purchases'
          ? await ordersService.getMyOrders(token, currentPage, 10)
          : await ordersService.getReceivedOrders(token, currentPage, 10);

      setOrders(res.content);
      setTotalPages(res.totalPages);
    } catch (err: unknown) {
      console.error(err);
      toast.error('Erro ao carregar os pedidos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(0);
    fetchOrders(0);
  }, [activeTab]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchOrders(newPage);
  };

  const handleCompleteOrder = async (orderId: string) => {
    try {
      const token = await getAccessTokenSilently();
      await ordersService.completeOrder(orderId, token);
      toast.success('Pedido concluído com sucesso!');
      fetchOrders(page);
    } catch (err: unknown) {
      console.error(err);
      toast.error('Erro ao concluir o pedido');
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
      const token = await getAccessTokenSilently();
      await reviewsService.createReview(selectedOrder.id, rating, comment, token);
      toast.success('Avaliação enviada com sucesso!');
      setSelectedOrder(null);
      setComment('');
      setRating(5);
      fetchOrders(page);
    } catch (err: unknown) {
      console.error(err);
      toast.error('Erro ao enviar avaliação. Certifique-se de que as regras foram seguidas.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'AWAITING_PAYMENT':
        return (
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">
            Aguardando Pagamento
          </span>
        );
      case 'PAID':
        return (
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20">
            Pago
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-500/10 text-green-500 border border-green-500/20">
            Concluído
          </span>
        );
      case 'REVIEWED':
        return (
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-purple-500/10 text-purple-500 border border-purple-500/20">
            Avaliado
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-red-500/10 text-red-500 border border-red-500/20">
            Cancelado
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-500/10 text-gray-400 border border-gray-500/20">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Pedidos e Vendas</h1>
          <p className="text-surface-400 text-sm">
            Gerencie suas compras e vendas de serviços na plataforma
          </p>
        </div>

        {isSeller && (
          <div className="flex bg-surface-900 p-1.5 rounded-xl border border-white/5 self-start">
            <button
              onClick={() => startTransition(() => setActiveTab('purchases'))}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'purchases'
                  ? 'bg-white/10 text-white'
                  : 'text-surface-400 hover:text-white'
              }`}
            >
              Minhas Compras
            </button>
            <button
              onClick={() => startTransition(() => setActiveTab('sales'))}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'sales'
                  ? 'bg-white/10 text-white'
                  : 'text-surface-400 hover:text-white'
              }`}
            >
              Minhas Vendas
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid place-content-center py-20">
          <div className="w-8 h-8 rounded-full border-2 border-white/10 border-t-white animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-surface-900/50 border border-white/5 rounded-3xl p-8">
          <FiShoppingBag className="w-12 h-12 text-surface-600 mb-4" />
          <h3 className="text-lg font-semibold text-white mb-1">Nenhum pedido encontrado</h3>
          <p className="text-sm text-surface-400 max-w-sm">
            Você ainda não possui pedidos nesta seção.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="p-5 bg-surface-900/40 border border-white/5 rounded-2xl hover:border-white/10 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-3">
                  <span className="text-white font-semibold text-base">
                    {order.listingTitle || 'Serviço Contratado'}
                  </span>
                  {getStatusBadge(order.status)}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-surface-400">
                  <span>ID: {order.id.slice(0, 8)}</span>
                  <span>
                    {activeTab === 'purchases' ? 'Vendedor' : 'Comprador'}:{' '}
                    <span className="text-white">
                      {activeTab === 'purchases' ? order.sellerName : order.buyerName}
                    </span>
                  </span>
                  <span>
                    Data: {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end md:self-auto">
                <span className="text-white font-bold text-lg mr-4">
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  }).format(order.totalAmount)}
                </span>

                {activeTab === 'sales' && order.status === 'PAID' && (
                  <button
                    onClick={() => handleCompleteOrder(order.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold text-sm rounded-xl transition-all"
                  >
                    <FiCheckCircle className="w-4 h-4" /> Concluir Serviço
                  </button>
                )}

                {activeTab === 'purchases' && order.status === 'COMPLETED' && (
                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-black font-bold text-sm rounded-xl transition-all"
                  >
                    <FiStar className="w-4 h-4" /> Avaliar Serviço
                  </button>
                )}
              </div>
            </div>
          ))}

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-4">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 0}
                className="px-4 py-2 bg-surface-900 text-white rounded-lg disabled:opacity-40 text-sm font-semibold border border-white/5"
              >
                Anterior
              </button>
              <span className="px-4 py-2 text-sm text-surface-400">
                Página {page + 1} de {totalPages}
              </span>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages - 1}
                className="px-4 py-2 bg-surface-900 text-white rounded-lg disabled:opacity-40 text-sm font-semibold border border-white/5"
              >
                Próxima
              </button>
            </div>
          )}
        </div>
      )}

      {/* Review Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-content-center p-4">
          <div className="bg-surface-900 border border-white/10 p-6 rounded-3xl max-w-md w-full space-y-4 animate-scale-up shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <FiStar className="text-amber-400" /> Avaliar Serviço
              </h2>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-surface-400 hover:text-white transition-all"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-surface-400">
              Sua avaliação ajudará outros compradores e o vendedor a melhorar o serviço.
            </p>

            <div className="p-3 bg-surface-800/30 rounded-2xl border border-white/5 space-y-1">
              <span className="text-xs text-surface-400 font-medium">Serviço</span>
              <p className="text-sm font-bold text-white">{selectedOrder.listingTitle}</p>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs text-surface-400 font-semibold block">Nota</label>
                <div className="flex gap-2 justify-center py-2 bg-surface-800/20 rounded-2xl border border-white/5">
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
                  className="px-4 py-2.5 bg-surface-800 hover:bg-surface-700 text-white font-semibold text-sm rounded-xl transition-all"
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

import React from 'react';
import { FiInbox, FiFilter } from 'react-icons/fi';
import { useSellerOffers } from '@/features/offers/hooks/use-seller-offers.hook';
import { OfferCard } from '@/features/offers/components/OfferCard';
import type { OfferStatus } from '@/features/offers/types/offers.types';
import { Skeleton } from '@/components/common/skeleton/skeleton.component';

const OffersPage: React.FC = () => {
  const {
    offers,
    loading,
    error,
    statusFilter,
    setStatusFilter,
    handleAccept,
    handleReject,
  } = useSellerOffers();

  const statuses: { label: string; value?: OfferStatus }[] = [
    { label: 'Todas', value: undefined },
    { label: 'Pendentes', value: 'PENDING' },
    { label: 'Aceitas', value: 'ACCEPTED' },
    { label: 'Recusadas', value: 'REJECTED' },
    { label: 'Canceladas', value: 'CANCELLED' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-black text-white mb-2 tracking-tight">
            PROPOSTAS <span className="text-primary">RECEBIDAS</span>
          </h1>
          <p className="text-surface-400 max-w-lg">
            Gerencie as propostas enviadas por compradores interessados nos seus serviços.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white/5 p-2 rounded-2xl border border-white/10 overflow-x-auto no-scrollbar">
          <FiFilter className="text-primary ml-2 shrink-0" />
          {statuses.map((s) => (
            <button
              key={s.label}
              onClick={() => setStatusFilter(s.value)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                statusFilter === s.value
                  ? 'bg-primary text-secondary'
                  : 'text-surface-400 hover:bg-white/5'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6 flex items-center gap-3">
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-3xl p-6 h-[350px]">
              <Skeleton className="w-20 h-6 mb-4" />
              <Skeleton className="w-full h-8 mb-6" />
              <Skeleton className="w-full h-4 mb-2" />
              <Skeleton className="w-2/3 h-4 mb-8" />
              <div className="flex gap-3 mt-auto">
                <Skeleton className="flex-1 h-12 rounded-2xl" />
                <Skeleton className="flex-1 h-12 rounded-2xl" />
              </div>
            </div>
          ))}
        </div>
      ) : offers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {offers.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              onAccept={handleAccept}
              onReject={handleReject}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white/5 border border-dashed border-white/10 rounded-[40px] p-20 text-center animate-slide-up">
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/10">
            <FiInbox className="w-10 h-10 text-surface-600" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">Nenhuma proposta encontrada</h3>
          <p className="text-surface-400">
            {statusFilter
              ? `Você não possui propostas com o status "${statusFilter}" no momento.`
              : 'Você ainda não recebeu nenhuma proposta para seus anúncios.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default OffersPage;

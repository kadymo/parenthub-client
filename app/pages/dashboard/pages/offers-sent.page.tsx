import React from 'react';
import { FiInbox, FiFilter } from 'react-icons/fi';
import { useBuyerOffers } from '@/features/offers/hooks/use-buyer-offers.hook';
import { SentOfferCard } from '@/features/offers/components/SentOfferCard';
import type { OfferStatus } from '@/features/offers/types/offers.types';
import { Skeleton } from '@/components/common/skeleton/skeleton.component';

const OffersSentPage: React.FC = () => {
  const {
    offers,
    loading,
    error,
    statusFilter,
    setStatusFilter,
    handleCancel,
  } = useBuyerOffers();

  const statuses: { label: string; value?: OfferStatus }[] = [
    { label: 'Todas', value: undefined },
    { label: 'Pendentes', value: 'PENDING' },
    { label: 'Aceitas', value: 'ACCEPTED' },
    { label: 'Recusadas', value: 'REJECTED' },
    { label: 'Canceladas', value: 'CANCELLED' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight">
            Propostas <span className="text-primary">enviadas</span>
          </h1>
          <p className="text-surface-400 max-w-lg">
            Acompanhe o status das propostas que você enviou para contratar mentores.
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
            <div key={i} className="bg-white/5 border border-white/10 rounded-3xl p-6 h-[250px]">
              <Skeleton className="w-20 h-6 mb-4" />
              <Skeleton className="w-full h-8 mb-6" />
              <Skeleton className="w-full h-4 mb-2" />
              <Skeleton className="w-2/3 h-4 mt-auto" />
            </div>
          ))}
        </div>
      ) : offers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {offers.map((offer) => (
            <SentOfferCard
              key={offer.id}
              offer={offer}
              onCancel={handleCancel}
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
              ? `Você não possui propostas enviadas com o status "${statusFilter}" no momento.`
              : 'Você ainda não enviou nenhuma proposta.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default OffersSentPage;

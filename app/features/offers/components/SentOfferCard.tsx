import React, { useState } from 'react';
import { FiX, FiClock, FiMessageSquare, FiAlertCircle } from 'react-icons/fi';
import type { Offer } from '../types/offers.types';
import { cn } from '@/utils/cn';

interface SentOfferCardProps {
  offer: Offer;
  onCancel: (id: string) => Promise<unknown>;
}

export const SentOfferCard: React.FC<SentOfferCardProps> = ({ offer, onCancel }) => {
  const [loading, setLoading] = useState(false);

  const handleCancel = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await onCancel(offer.id);
    } catch {
      // Error handled by hook
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    PENDING: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    ACCEPTED: 'bg-green-500/20 text-green-400 border-green-500/30',
    REJECTED: 'bg-red-500/20 text-red-400 border-red-500/30',
    CANCELLED: 'bg-surface-500/20 text-surface-400 border-surface-500/30',
  };

  const statusLabels = {
    PENDING: 'Pendente',
    ACCEPTED: 'Aceita',
    REJECTED: 'Recusada',
    CANCELLED: 'Cancelada',
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/10 hover:border-primary/50 transition-all duration-300">
      <div className="p-6 flex flex-col h-full justify-between min-h-[250px]">
        <div>
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className={cn(
                "px-3 py-1 rounded-full text-xs font-bold border",
                statusColors[offer.status]
              )}>
                {statusLabels[offer.status] || offer.status}
              </span>
              <h3 className="text-xl font-bold text-white mt-2">{offer.listingTitle}</h3>
            </div>
            <div className="text-right">
              <div className="text-2xl font-black text-primary">
                R$ {offer.offeredPrice.toLocaleString()}
              </div>
              <div className="text-xs text-surface-400">
                {offer.listingPricingModel === 'HOURLY' ? 'por hora' : 'preço fixo'}
              </div>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <div className="flex items-center gap-2 text-surface-400">
              <FiClock className="text-primary" />
              <span className="text-xs">{new Date(offer.createdAt).toLocaleString()}</span>
            </div>
            {offer.message && (
              <div className="flex gap-2 p-3 bg-white/5 rounded-xl border border-white/5">
                <FiMessageSquare className="text-primary mt-1 shrink-0" />
                <p className="text-sm text-surface-300 italic">&quot;{offer.message}&quot;</p>
              </div>
            )}
            {offer.rejectionReason && (
              <div className="flex gap-2 p-3 bg-red-500/10 rounded-xl border border-red-500/20">
                <FiAlertCircle className="text-red-400 mt-1 shrink-0" />
                <p className="text-sm text-red-400">Motivo da recusa: {offer.rejectionReason}</p>
              </div>
            )}
          </div>
        </div>

        {offer.status === 'PENDING' && (
          <div className="mt-auto">
            <button
              onClick={handleCancel}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/5 text-white border border-white/10 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 transition-all font-bold disabled:opacity-50"
            >
              <FiX /> Cancelar Proposta
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

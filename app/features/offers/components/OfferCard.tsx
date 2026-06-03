import React, { useState } from 'react';
import { FiCheck, FiX, FiClock, FiUser, FiMessageSquare, FiAlertCircle } from 'react-icons/fi';
import type { Offer } from '../types/offers.types';
import { cn } from '@/utils/cn';
import { formatUsername } from '@/utils/format-username';

interface OfferCardProps {
  offer: Offer;
  onAccept: (id: string) => Promise<unknown>;
  onReject: (id: string, reason?: string) => Promise<unknown>;
}

export const OfferCard: React.FC<OfferCardProps> = ({ offer, onAccept, onReject }) => {
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAccept = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await onAccept(offer.id);
    } catch {
      // Error handled by hook
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await onReject(offer.id, rejectionReason);
      setIsRejecting(false);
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

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/10 hover:border-primary/50 transition-all duration-300">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className={cn(
              "px-3 py-1 rounded-full text-xs font-bold border",
              statusColors[offer.status]
            )}>
              {offer.status}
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
          <div className="flex items-center gap-2 text-surface-300">
            <FiUser className="text-primary" />
            <span className="text-sm font-semibold">{formatUsername(offer.buyerName)}</span>
          </div>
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
              <p className="text-sm text-red-400">Motivo: {offer.rejectionReason}</p>
            </div>
          )}
        </div>

        {offer.status === 'PENDING' && !isRejecting && (
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleAccept}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-green-500 text-secondary hover:bg-green-400 transition-colors font-bold disabled:opacity-50"
            >
              <FiCheck /> Aceitar
            </button>
            <button
              onClick={() => setIsRejecting(true)}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/5 text-white border border-white/10 hover:bg-white/10 transition-colors font-bold disabled:opacity-50"
            >
              <FiX /> Recusar
            </button>
          </div>
        )}

        {isRejecting && (
          <div className="mt-6 space-y-4 animate-in fade-in slide-in-from-top-2">
            <div>
              <label className="block text-sm text-surface-400 mb-2">Motivo da recusa (opcional)</label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                maxLength={500}
                placeholder="Explique por que não pode aceitar esta proposta..."
                className="w-full px-4 py-3 bg-surface-950 border border-white/10 rounded-xl focus:outline-none focus:border-red-500 transition-colors resize-none text-white text-sm"
                rows={3}
              />
              <div className="text-[10px] text-surface-500 text-right mt-1">
                {rejectionReason.length}/500
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleReject}
                disabled={loading}
                className="flex-1 py-3 rounded-2xl bg-red-500 text-white hover:bg-red-400 transition-colors font-bold disabled:opacity-50"
              >
                Confirmar Recusa
              </button>
              <button
                onClick={() => setIsRejecting(false)}
                disabled={loading}
                className="flex-1 py-3 rounded-2xl bg-white/5 text-white border border-white/10 hover:bg-white/10 transition-colors font-bold"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import { useState, useEffect, useCallback } from 'react';
import type { Offer, OfferStatus } from '../types/offers.types';
import { offersService } from '../services/offers.service';

export const useSellerOffers = (initialStatus?: OfferStatus) => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<OfferStatus | undefined>(initialStatus);

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await offersService.getReceivedOffers(statusFilter);
      setOffers(data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch offers');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  const handleAccept = async (offerId: string) => {
    try {
      const result = await offersService.acceptOffer(offerId);
      // Refresh offers to reflect changes (including auto-rejected ones)
      await fetchOffers();
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to accept offer');
      throw err;
    }
  };

  const handleReject = async (offerId: string, reason?: string) => {
    try {
      const result = await offersService.rejectOffer(offerId, reason);
      await fetchOffers();
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to reject offer');
      throw err;
    }
  };

  return {
    offers,
    loading,
    error,
    statusFilter,
    setStatusFilter,
    handleAccept,
    handleReject,
    refresh: fetchOffers,
  };
};

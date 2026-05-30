import { useState, useEffect, useCallback } from 'react';
import type { Offer, OfferStatus } from '../types/offers.types';
import { offersService } from '../services/offers.service';
import { useAuth } from '@/context/auth/auth.context';

export const useSellerOffers = (initialStatus?: OfferStatus) => {
  const { getToken } = useAuth();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<OfferStatus | undefined>(
    initialStatus
  );

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const data = await offersService.getReceivedOffers(token, statusFilter);
      setOffers(data);
      setError(null);
    } catch {
      setError('Failed to fetch offers');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, getToken]);

  useEffect(() => {
    let isMounted = true;
    const loadOffers = async () => {
      if (isMounted) {
        await fetchOffers();
      }
    };
    void loadOffers();
    return () => {
      isMounted = false;
    };
  }, [fetchOffers]);

  const handleAccept = async (offerId: string) => {
    try {
      const token = await getToken();
      await offersService.acceptOffer(token, offerId);
      // Refresh offers to reflect changes (including auto-rejected ones)
      await fetchOffers();
    } catch (err) {
      const error = err as Error;
      setError(error.message || 'Failed to accept offer');
      throw err;
    }
  };

  const handleReject = async (offerId: string, reason?: string) => {
    try {
      const token = await getToken();
      await offersService.rejectOffer(token, offerId, reason);
      await fetchOffers();
    } catch (err) {
      const error = err as Error;
      setError(error.message || 'Failed to reject offer');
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

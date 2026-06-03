import { useState, useEffect, useCallback } from 'react';
import type { Offer, OfferStatus } from '../types/offers.types';
import { offersService } from '../services/offers.service';
import { useAuth } from '@/context/auth/auth.context';

export const useBuyerOffers = (initialStatus?: OfferStatus) => {
  const { getToken } = useAuth();
  const [allOffers, setAllOffers] = useState<Offer[]>([]);
  const [filteredOffers, setFilteredOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<OfferStatus | undefined>(
    initialStatus
  );

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const data = await offersService.getSentOffers(token);
      setAllOffers(data);
      setError(null);
    } catch {
      setError('Failed to fetch offers');
    } finally {
      setLoading(false);
    }
  }, [getToken]);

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

  useEffect(() => {
    if (statusFilter) {
      setFilteredOffers(allOffers.filter((o) => o.status === statusFilter));
    } else {
      setFilteredOffers(allOffers);
    }
  }, [allOffers, statusFilter]);

  const handleCancel = async (offerId: string) => {
    try {
      const token = await getToken();
      await offersService.cancelOffer(token, offerId);
      await fetchOffers();
    } catch (err) {
      const error = err as Error;
      setError(error.message || 'Failed to cancel offer');
      throw err;
    }
  };

  return {
    offers: filteredOffers,
    loading,
    error,
    statusFilter,
    setStatusFilter,
    handleCancel,
    refresh: fetchOffers,
  };
};

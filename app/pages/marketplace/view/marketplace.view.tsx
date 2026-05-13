import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/auth/auth.context';
import { useTranslation } from 'react-i18next';

import { MainLayout } from '@/layouts/main-layout/main-layout.layout';
import { ServiceCard } from '@/features/marketplace/components/service-card.component';
import listingService from '@/services/listing/listing.service';
import type {
  ListingResponse,
  CategoryResponse,
} from '@/services/listing/listing.service';
import {
  FiSearch,
  FiFilter,
  FiX,
  FiPackage,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi';

import { cn } from '@/utils/cn';

export function MarketplaceView() {
  const { getToken, isAuthenticated } = useAuth();
  const { t } = useTranslation();

  const [listings, setListings] = useState<ListingResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);

  const [searchTitle, setSearchTitle] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [minPrice, setMinPrice] = useState<number | ''>('');
  const [maxPrice, setMaxPrice] = useState<number | ''>('');

  useEffect(() => {
    listingService
      .getCategories()
      .then((data) => setCategories(data))
      .catch((error) => console.error('Failed to fetch categories', error));
  }, []);

  const fetchListings = useCallback(
    async (page = 0) => {
      setLoading(true);
      try {
        let token: string | undefined;
        if (isAuthenticated) {
          token = await getToken();
        }

        const data = await listingService.searchListings(
          {
            title: searchTitle || undefined,
            categoryId: selectedCategoryId || undefined,
            minPrice: minPrice === '' ? undefined : minPrice,
            maxPrice: maxPrice === '' ? undefined : maxPrice,
            page,
            size: 12,
          },
          token
        );
        setListings(data.content);
        setTotalPages(data.totalPages);
        setCurrentPage(data.number);
      } catch (error) {
        console.error('Failed to fetch listings', error);
      } finally {
        setLoading(false);
      }
    },
    [
      searchTitle,
      selectedCategoryId,
      minPrice,
      maxPrice,
      getToken,
      isAuthenticated,
    ]
  );

  useEffect(() => {
    const delay = setTimeout(() => {
      fetchListings(0);
    }, 400);
    return () => clearTimeout(delay);
  }, [fetchListings]);

  const clearFilters = () => {
    setSearchTitle('');
    setSelectedCategoryId('');
    setMinPrice('');
    setMaxPrice('');
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      fetchListings(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <MainLayout showFooter={false}>
      <div className="flex flex-col min-h-screen bg-secondary selection:bg-primary selection:text-white">
        <main className="flex-grow flex flex-col">
          <div className="max-w-[1920px] mx-auto w-full px-6 md:px-10 py-10">
            <div className="mb-12 animate-fade-in">
              <h1 className="text-4xl font-black text-white mb-2">
                {t('marketplace.title')}
              </h1>
              <p className="text-surface-400 text-lg">
                {t('marketplace.subtitle')}
              </p>
            </div>

            <section className="sticky top-20 z-40 -mx-6 px-6 md:-mx-10 md:px-10 py-6 bg-secondary/95 backdrop-blur-md border-b border-white/5 animate-slide-up [animation-delay:200ms]">
              <div className="flex flex-col lg:flex-row gap-6 items-center">
                <div className="relative w-full lg:flex-1">
                  <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-500 text-lg" />
                  <input
                    type="text"
                    placeholder={t('marketplace.search_placeholder')}
                    value={searchTitle}
                    onChange={(e) => setSearchTitle(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white placeholder:text-surface-600 focus:outline-none focus:border-primary/50 transition-all focus:ring-1 focus:ring-primary/20"
                  />
                </div>

                <div className="w-full lg:w-72 relative">
                  <FiFilter className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400" />
                  <select
                    value={selectedCategoryId}
                    onChange={(e) => setSelectedCategoryId(e.target.value)}
                    className="w-full bg-surface-950 border border-white/10 text-white rounded-2xl pl-12 pr-4 py-3 focus:outline-none focus:border-primary transition-colors appearance-none cursor-pointer"
                  >
                    <option value="">Todas categorias</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-3 w-full lg:w-auto">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) =>
                      setMinPrice(
                        e.target.value === '' ? '' : Number(e.target.value)
                      )
                    }
                    className="w-full lg:w-28 bg-surface-950 border border-white/10 text-white rounded-2xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                  />
                  <span className="text-surface-500">—</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) =>
                      setMaxPrice(
                        e.target.value === '' ? '' : Number(e.target.value)
                      )
                    }
                    className="w-full lg:w-28 bg-surface-950 border border-white/10 text-white rounded-2xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                  />
                </div>

                {(searchTitle ||
                  selectedCategoryId ||
                  minPrice !== '' ||
                  maxPrice !== '') && (
                  <button
                    onClick={clearFilters}
                    className="flex items-center gap-2 text-surface-400 hover:text-white transition-colors px-2"
                  >
                    <FiX />
                    <span className="text-sm font-medium">Limpar</span>
                  </button>
                )}
              </div>
            </section>

            <section className="animate-slide-up [animation-delay:400ms] mt-8">
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={i}
                      className="bg-white/5 rounded-3xl h-80 border border-white/10"
                    />
                  ))}
                </div>
              ) : listings.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-32 bg-white/5 rounded-[40px] border border-dashed border-white/10">
                  <div className="w-24 h-24 bg-surface-900 rounded-full flex items-center justify-center mb-8">
                    <FiPackage className="text-4xl text-surface-700" />
                  </div>
                  <p className="text-2xl font-black text-white mb-2">
                    Nenhum serviço encontrado
                  </p>
                  <p className="text-surface-500 text-center max-w-sm px-6">
                    Tente ajustar seus filtros para encontrar um serviço.
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {listings.map((listing) => (
                      <ServiceCard key={listing.id} listing={listing} />
                    ))}
                  </div>

                  {totalPages > 1 && (
                    <div className="flex justify-center items-center gap-4 mt-12 animate-fade-in">
                      <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 0}
                        className="p-3 rounded-xl bg-white/5 border border-white/10 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10 transition-colors"
                      >
                        <FiChevronLeft className="text-xl" />
                      </button>

                      <div className="flex items-center gap-2">
                        {[...Array(totalPages)].map((_, i) => (
                          <button
                            key={i}
                            onClick={() => handlePageChange(i)}
                            className={cn(
                              'w-10 h-10 rounded-xl font-bold transition-all',
                              currentPage === i
                                ? 'bg-primary text-secondary'
                                : 'bg-white/5 text-surface-400 hover:text-white hover:bg-white/10'
                            )}
                          >
                            {i + 1}
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages - 1}
                        className="p-3 rounded-xl bg-white/5 border border-white/10 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10 transition-colors"
                      >
                        <FiChevronRight className="text-xl" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        </main>
      </div>
    </MainLayout>
  );
}

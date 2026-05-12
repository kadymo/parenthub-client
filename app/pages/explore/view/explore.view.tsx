import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/auth/auth.context';
import { Logo } from '@/components/common/logo/logo.component';
import { MainLayout } from '@/layouts/main-layout/main-layout.layout';
import listingService from '@/services/listing/listing.service';
import type {
  ListingResponse,
  CategoryResponse,
} from '@/services/listing/listing.service';
import {
  FiSearch,
  FiFilter,
  FiPackage,
  FiChevronLeft,
  FiChevronRight,
  FiHome,
  FiSettings,
  FiLogOut,
  FiUser,
  FiX,
} from 'react-icons/fi';
import { useNavigate, useSearchParams } from 'react-router';
import { cn } from '@/utils/cn';

export function ExploreView() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [listings, setListings] = useState<ListingResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);

  // Filter states
  const [searchTitle, setSearchTitle] = useState(searchParams.get('q') || '');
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
        const data = await listingService.searchListings({
          title: searchTitle || undefined,
          categoryId: selectedCategoryId || undefined,
          minPrice: minPrice === '' ? undefined : minPrice,
          maxPrice: maxPrice === '' ? undefined : maxPrice,
          page,
          size: 12,
        });
        setListings(data.content);
        setTotalPages(data.totalPages);
        setCurrentPage(data.number);
      } catch (error) {
        console.error('Failed to fetch listings', error);
      } finally {
        setLoading(false);
      }
    },
    [searchTitle, selectedCategoryId, minPrice, maxPrice]
  );

  useEffect(() => {
    const delay = setTimeout(() => {
      fetchListings(0);
      const currentQ = searchParams.get('q') || '';
      if (searchTitle !== currentQ) {
        if (searchTitle) {
          setSearchParams({ q: searchTitle }, { replace: true });
        } else {
          const params = new URLSearchParams(searchParams);
          params.delete('q');
          setSearchParams(params, { replace: true });
        }
      }
    }, 400);
    return () => clearTimeout(delay);
  }, [fetchListings, searchTitle, setSearchParams, searchParams]);

  const menuItems = [
    {
      icon: FiHome,
      label: t('dashboard.menu.home'),
      active: false,
      path: '/dashboard',
    },
    {
      icon: FiSearch,
      label: t('dashboard.menu.explore'),
      active: true,
      path: '/explore',
    },
  ];

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      fetchListings(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const clearFilters = () => {
    setSearchTitle('');
    setSelectedCategoryId('');
    setMinPrice('');
    setMaxPrice('');
  };

  return (
    <MainLayout>
      <div className="flex min-h-[calc(100vh-80px)] bg-secondary selection:bg-primary selection:text-white">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-64 bg-surface-950 border-r border-white/5 p-6 pt-10">
          <div className="mb-12">
            <Logo size="sm" />
          </div>

          <nav className="flex-grow space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 group',
                  item.active
                    ? 'bg-primary text-secondary'
                    : 'text-surface-400 hover:bg-white/5 hover:text-white'
                )}
              >
                <item.icon
                  className={cn(
                    'text-xl',
                    item.active ? 'text-secondary' : 'group-hover:text-primary'
                  )}
                />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="pt-6 border-t border-white/5 space-y-2">
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-surface-400 hover:bg-white/5 hover:text-white transition-all">
              <FiSettings className="text-xl" />
              {t('dashboard.menu.settings')}
            </button>
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-error/70 hover:bg-error/10 hover:text-error transition-all"
            >
              <FiLogOut className="text-xl" />
              {t('dashboard.menu.logout')}
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-grow p-6 md:p-10 lg:p-12 overflow-y-auto">
          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 animate-fade-in">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                {t('explore.title', { defaultValue: 'Explore Mentores' })}
              </h1>
              <p className="text-surface-400 text-lg">
                {t('explore.subtitle', {
                  defaultValue: 'Encontre o mentor ideal para você.',
                })}
              </p>
            </div>

            <div className="flex items-center gap-4 bg-white/5 p-2 pr-6 rounded-full border border-white/10">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary/20 bg-surface-800 flex items-center justify-center shrink-0 relative">
                {user?.picture ? (
                  <img
                    src={user.picture}
                    alt={user.name}
                    className="w-full h-full object-cover relative z-10"
                  />
                ) : null}
                <FiUser className="text-xl text-surface-400 absolute" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white leading-none truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-surface-500 truncate capitalize">
                  {user?.role?.toLowerCase() || 'Buyer'}
                </p>
              </div>
            </div>
          </header>

          {/* Search and Filters Bar */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mb-8 animate-slide-up [animation-delay:100ms]">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Search Input */}
              <div className="flex-grow relative">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400 text-xl" />
                <input
                  type="text"
                  placeholder={t('explore.search_placeholder', {
                    defaultValue: 'Buscar por título...',
                  })}
                  value={searchTitle}
                  onChange={(e) => setSearchTitle(e.target.value)}
                  className="w-full bg-surface-950 border border-white/10 text-white rounded-2xl pl-12 pr-4 py-3 focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              {/* Category Filter */}
              <div className="w-full lg:w-64 relative">
                <FiFilter className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400" />
                <select
                  value={selectedCategoryId}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  className="w-full bg-surface-950 border border-white/10 text-white rounded-2xl pl-12 pr-4 py-3 focus:outline-none focus:border-primary transition-colors appearance-none cursor-pointer"
                >
                  <option value="">
                    {t('explore.all_categories', {
                      defaultValue: 'Todas categorias',
                    })}
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  placeholder={t('explore.min_price', { defaultValue: 'Min' })}
                  value={minPrice}
                  onChange={(e) =>
                    setMinPrice(
                      e.target.value === '' ? '' : Number(e.target.value)
                    )
                  }
                  className="w-24 bg-surface-950 border border-white/10 text-white rounded-2xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                />
                <span className="text-surface-500">—</span>
                <input
                  type="number"
                  placeholder={t('explore.max_price', { defaultValue: 'Max' })}
                  value={maxPrice}
                  onChange={(e) =>
                    setMaxPrice(
                      e.target.value === '' ? '' : Number(e.target.value)
                    )
                  }
                  className="w-24 bg-surface-950 border border-white/10 text-white rounded-2xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              {/* Clear Filters */}
              {(searchTitle ||
                selectedCategoryId ||
                minPrice !== '' ||
                maxPrice !== '') && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-2 text-surface-400 hover:text-white transition-colors px-2"
                >
                  <FiX />
                  <span className="text-sm font-medium">
                    {t('explore.clear', { defaultValue: 'Limpar' })}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Results Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white/5 rounded-3xl h-80 border border-white/10"
                />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="bg-white/5 border border-dashed border-white/10 rounded-3xl p-16 text-center animate-slide-up">
              <FiPackage className="text-5xl text-surface-500 mx-auto mb-4" />
              <p className="text-surface-400 mb-6 text-lg">
                {t('explore.no_results', {
                  defaultValue: 'Nenhum mentor encontrado com estes filtros.',
                })}
              </p>
              <button
                onClick={clearFilters}
                className="text-primary hover:underline font-semibold"
              >
                {t('explore.reset_filters', {
                  defaultValue: 'Tentar novamente',
                })}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-slide-up [animation-delay:200ms]">
                {listings.map((listing) => (
                  <div
                    key={listing.id}
                    className="group bg-white/5 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/10 hover:border-primary/50 transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="relative h-48 overflow-hidden">
                      {listing.imageUrls && listing.imageUrls.length > 0 ? (
                        <img
                          src={listing.imageUrls[0]}
                          alt={listing.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-surface-800 flex items-center justify-center">
                          <FiPackage className="text-4xl text-surface-600" />
                        </div>
                      )}
                      <div className="absolute top-4 right-4">
                        <span className="bg-primary/20 text-primary border border-primary/30 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                          {listing.categoryName}
                        </span>
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-lg text-white truncate flex-1 pr-2">
                          {listing.title}
                        </h3>
                        <span className="text-primary font-bold whitespace-nowrap">
                          ${listing.price.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-surface-400 text-sm mb-4 line-clamp-2 min-h-[40px]">
                        {listing.description}
                      </p>

                      <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                        <div className="w-8 h-8 rounded-full bg-surface-700 flex items-center justify-center text-xs font-bold text-white">
                          {listing.sellerName.charAt(0)}
                        </div>
                        <span className="text-xs text-surface-400 font-medium">
                          {listing.sellerName}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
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
        </main>
      </div>
    </MainLayout>
  );
}

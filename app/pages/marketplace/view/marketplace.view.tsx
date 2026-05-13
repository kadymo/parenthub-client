import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/auth/auth.context';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Logo } from '@/components/common/logo/logo.component';
import { MainLayout } from '@/layouts/main-layout/main-layout.layout';
import listingService from '@/services/listing/listing.service';
import type {
  ListingResponse,
  CategoryResponse,
} from '@/services/listing/listing.service';
import {
  FiUser,
  FiSettings,
  FiLogOut,
  FiHome,
  FiSearch,
  FiCalendar,
  FiMessageCircle,
  FiPlus,
  FiFilter,
  FiX,
  FiPackage,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi';

import { cn } from '@/utils/cn';
import { FEATURE_FLAGS } from '@/utils/feature-flags';

export function MarketplaceView() {
  const { user, logout, getToken, isAuthenticated } = useAuth();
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

  const navItems = [
    { icon: FiHome, label: t('dashboard.menu.home'), active: true, show: true },
    {
      icon: FiSearch,
      label: t('dashboard.menu.explore'),
      active: false,
      show: FEATURE_FLAGS.MARKETPLACE_IMAGE,
    },
    {
      icon: FiCalendar,
      label: t('dashboard.menu.sessions'),
      active: false,
      show: false,
    },
    {
      icon: FiMessageCircle,
      label: t('dashboard.menu.messages'),
      active: false,
      show: false,
    },
  ];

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
        <header className="sticky top-0 z-50 w-full bg-secondary/80 backdrop-blur-xl border-b border-white/5">
          <div className="max-w-[1920px] mx-auto px-6 md:px-10 h-20 flex items-center justify-between">
            <div className="flex items-center gap-12">
              <Logo size="md" />

              <nav className="hidden lg:flex items-center gap-2">
                {navItems
                  .filter((i) => i.show)
                  .map((item) => (
                    <button
                      key={item.label}
                      className={cn(
                        'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200',
                        item.active
                          ? 'text-primary bg-primary/10'
                          : 'text-surface-400 hover:text-white hover:bg-white/5'
                      )}
                    >
                      <item.icon className="text-lg" />
                      {item.label}
                    </button>
                  ))}
              </nav>
            </div>

            <div className="flex items-center gap-6">
              <div className="hidden md:flex items-center gap-4 border-r border-white/10 pr-6">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-surface-300 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <FiHome />
                  Dashboard
                </Link>
                {(user?.role === 'SELLER' || user?.role === 'ADMIN') &&
                  FEATURE_FLAGS.MARKETPLACE_CREATE && (
                    <Link
                      to="/dashboard/create-listing"
                      className="flex items-center gap-2 btn-primary px-5 py-2 rounded-xl text-sm font-bold"
                    >
                      <FiPlus />
                      {t('marketplace.seller.create_listing')}
                    </Link>
                  )}
                <button className="p-2 text-surface-400 hover:text-white transition-colors">
                  <FiSettings className="text-xl" />
                </button>
                <button
                  onClick={logout}
                  className="p-2 text-error/70 hover:text-error transition-colors"
                  title={t('dashboard.menu.logout')}
                >
                  <FiLogOut className="text-xl" />
                </button>
              </div>

              <div className="flex items-center gap-3 bg-white/5 p-1.5 pr-4 rounded-full border border-white/10">
                <div className="w-9 h-9 rounded-full overflow-hidden border border-primary/20 bg-surface-800 flex items-center justify-center shrink-0 relative">
                  {user?.picture ? (
                    <img
                      src={user.picture}
                      alt={user.name}
                      className="w-full h-full object-cover relative z-10"
                      onError={(e) => {
                        (e.target as HTMLImageElement).classList.add('hidden');
                      }}
                    />
                  ) : null}
                  <FiUser className="text-lg text-surface-400 absolute" />
                </div>
                <div className="hidden sm:block min-w-0">
                  <p className="text-xs font-bold text-white leading-none truncate">
                    {user?.name}
                  </p>
                  <p className="text-[10px] text-surface-500 truncate uppercase tracking-wider mt-0.5">
                    {user?.role === 'ADMIN'
                      ? 'Administrador'
                      : user?.role === 'SELLER'
                        ? t('dashboard.role.parent')
                        : t('dashboard.role.child')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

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
                      <Link
                        key={listing.id}
                        to={`/marketplace/${listing.id}`}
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
                          <div className="flex justify-between items-start mb-2 gap-2">
                            <h3 className="font-bold text-lg text-white truncate flex-1">
                              {listing.title}
                            </h3>
                            <span className="text-primary font-bold whitespace-nowrap">
                              R$ {listing.price.toFixed(2)}
                            </span>
                          </div>
                          <p className="text-surface-400 text-sm mb-4 line-clamp-2 min-h-[40px]">
                            {listing.description}
                          </p>

                          <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                            <div className="w-8 h-8 rounded-full bg-surface-700 flex items-center justify-center text-xs font-bold text-white">
                              {(listing.sellerName || '?').charAt(0)}
                            </div>
                            <span className="text-xs text-surface-400 font-medium truncate">
                              {listing.sellerName || 'Mentor'}
                            </span>
                          </div>
                        </div>
                      </Link>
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

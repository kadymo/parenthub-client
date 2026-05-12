import { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth/auth.context';
import { useTranslation, Trans } from 'react-i18next';
import { Logo } from '@/components/common/logo/logo.component';
import { MainLayout } from '@/layouts/main-layout/main-layout.layout';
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
} from 'react-icons/fi';

import { cn } from '@/utils/cn';
import { FEATURE_FLAGS } from '@/utils/feature-flags';
import { ServiceCard } from '@/features/marketplace/components/service-card.component';
import { ServiceCardSkeleton } from '@/features/marketplace/components/service-card-skeleton.component';
import { mockListings } from '@/features/marketplace/mocks/marketplace.mock';
import type { ServiceCategory } from '@/features/marketplace/types/marketplace.types';

export function MarketplaceView() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<
    ServiceCategory | 'ALL'
  >('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Simulate initial loading
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const navItems = [
    { icon: FiHome, label: t('dashboard.menu.home'), active: true, show: true },
    {
      icon: FiSearch,
      label: t('dashboard.menu.explore'),
      active: false,
      show: FEATURE_FLAGS.MARKETPLACE_IMAGE,
    }, // Using image flag as proxy for explore feature
    {
      icon: FiCalendar,
      label: t('dashboard.menu.sessions'),
      active: false,
      show: false,
    }, // Not implemented
    {
      icon: FiMessageCircle,
      label: t('dashboard.menu.messages'),
      active: false,
      show: false, // Not implemented
    },
  ];

  const categories: { key: ServiceCategory | 'ALL'; label: string }[] = [
    { key: 'ALL', label: t('marketplace.filter_all') },
    { key: 'MENTORSHIP', label: t('marketplace.categories.MENTORSHIP') },
    {
      key: 'EMOTIONAL_SUPPORT',
      label: t('marketplace.categories.EMOTIONAL_SUPPORT'),
    },
    { key: 'ACCOMPANIMENT', label: t('marketplace.categories.ACCOMPANIMENT') },
    { key: 'ADVICE', label: t('marketplace.categories.ADVICE') },
    {
      key: 'PRACTICAL_SKILLS',
      label: t('marketplace.categories.PRACTICAL_SKILLS'),
    },
  ];

  const filteredListings = mockListings.filter((listing) => {
    const matchesCategory =
      selectedCategory === 'ALL' || listing.category === selectedCategory;
    const matchesSearch =
      listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      listing.sellerName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <MainLayout showFooter={false}>
      <div className="flex flex-col min-h-screen bg-secondary selection:bg-primary selection:text-white">
        {/* Top Navbar */}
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
                {(user?.role === 'SELLER' || user?.role === 'ADMIN') &&
                  FEATURE_FLAGS.MARKETPLACE_CREATE && (
                    <button className="flex items-center gap-2 btn-primary px-5 py-2 rounded-xl text-sm font-bold">
                      <FiPlus />
                      {t('marketplace.seller.create_listing')}
                    </button>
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

        {/* Main Content Area */}
        <main className="flex-grow flex flex-col">
          <div className="max-w-[1920px] mx-auto w-full px-6 md:px-10 py-10">
            {/* Hero / Welcome */}
            <div className="mb-12 animate-fade-in">
              <h1 className="text-4xl font-black text-white mb-2">
                <Trans
                  i18nKey="dashboard.welcome_user"
                  values={{ name: user?.name?.split(' ')[0] || 'User' }}
                  components={{ 1: <span className="text-primary" /> }}
                />
              </h1>
              <p className="text-surface-400 text-lg">
                {t('dashboard.subtitle')}
              </p>
            </div>

            {/* Search and Filters Bar */}
            <section className="sticky top-20 z-40 -mx-6 px-6 md:-mx-10 md:px-10 py-6 bg-secondary/95 backdrop-blur-md border-b border-white/5 animate-slide-up [animation-delay:200ms]">
              <div className="flex flex-col xl:flex-row gap-6 items-center justify-between">
                <div className="relative w-full xl:max-w-xl">
                  <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-500 text-lg" />
                  <input
                    type="text"
                    placeholder={t('marketplace.search_placeholder')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white placeholder:text-surface-600 focus:outline-none focus:border-primary/50 transition-all focus:ring-1 focus:ring-primary/20"
                  />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-2 w-full xl:w-auto no-scrollbar">
                  <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-surface-400 text-sm whitespace-nowrap">
                    <FiFilter />
                    <span className="font-bold">Filtrar por:</span>
                  </div>
                  {categories.map((cat) => (
                    <button
                      key={cat.key}
                      onClick={() => setSelectedCategory(cat.key)}
                      className={cn(
                        'px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all duration-200 border',
                        selectedCategory === cat.key
                          ? 'bg-primary text-secondary border-primary shadow-lg shadow-primary/20'
                          : 'bg-white/5 text-surface-400 border-white/10 hover:border-white/20 hover:text-white'
                      )}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Marketplace Grid */}
            <section className="animate-slide-up [animation-delay:400ms]">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-white flex items-center gap-3">
                  {t('marketplace.title')}
                  <span className="text-xs font-bold text-surface-500 bg-white/5 px-3 py-1 rounded-full border border-white/10 uppercase tracking-widest">
                    {filteredListings.length}{' '}
                    {t('marketplace.seller.my_listings')}
                  </span>
                </h2>
              </div>

              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <ServiceCardSkeleton key={i} />
                  ))}
                </div>
              ) : filteredListings.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                  {filteredListings.map((listing) => (
                    <ServiceCard key={listing.id} listing={listing} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-32 bg-white/5 rounded-[40px] border border-dashed border-white/10">
                  <div className="w-24 h-24 bg-surface-900 rounded-full flex items-center justify-center mb-8">
                    <FiSearch className="text-4xl text-surface-700" />
                  </div>
                  <p className="text-2xl font-black text-white mb-2">
                    Nenhum serviço encontrado
                  </p>
                  <p className="text-surface-500 text-center max-w-sm px-6">
                    Tente ajustar seus filtros ou busca para encontrar a
                    presença que você precisa.
                  </p>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </MainLayout>
  );
}

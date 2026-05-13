import { useEffect, useMemo, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Link } from 'react-router';
import { useTranslation, Trans } from 'react-i18next';
import { useAuth } from '@/context/auth/auth.context';
import { Logo } from '@/components/common/logo/logo.component';
import { MainLayout } from '@/layouts/main-layout/main-layout.layout';
import listingService from '@/services/listing/listing.service';
import type { ListingResponse } from '@/services/listing/listing.service';
import {
  FiUser,
  FiSettings,
  FiLogOut,
  FiHome,
  FiPlusCircle,
  FiPackage,
  FiFilter,
} from 'react-icons/fi';

import { cn } from '@/utils/cn';

export function DashboardView() {
  const { user, logout } = useAuth();
  const { getAccessTokenSilently } = useAuth0();
  const { t } = useTranslation();

  const isSeller = user?.role === 'SELLER';

  const [listings, setListings] = useState<ListingResponse[]>([]);
  const [loading, setLoading] = useState(isSeller);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [activeTab, setActiveTab] = useState<'HOME' | 'LISTINGS'>('HOME');

  useEffect(() => {
    if (!isSeller) return;
    const fetchListings = async () => {
      try {
        const token = await getAccessTokenSilently();
        const data = await listingService.getSellerListings(token);
        setListings(data);
      } catch (error) {
        console.error('Failed to fetch listings', error);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, [getAccessTokenSilently, isSeller]);

  const filteredListings = useMemo(() => {
    if (statusFilter === 'ALL') return listings;
    return listings.filter((l) => l.status === statusFilter);
  }, [statusFilter, listings]);

  const menuItems = useMemo(() => {
    const items = [
      {
        id: 'HOME',
        icon: FiHome,
        label: t('dashboard.menu.home'),
        active: activeTab === 'HOME',
      },
    ];

    if (isSeller) {
      items.push({
        id: 'LISTINGS',
        icon: FiPackage,
        label: t('dashboard.listings.title', { defaultValue: 'Seus anúncios' }),
        active: activeTab === 'LISTINGS',
      });
    }

    return items;
  }, [isSeller, activeTab, t]);

  const statusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-500/20 text-green-400 border border-green-500/30';
      case 'DRAFT':
        return 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30';
      case 'SOLD':
        return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
      default:
        return 'bg-surface-500/20 text-surface-400 border border-surface-500/30';
    }
  };

  const stats = [
    {
      icon: FiPackage,
      label: t('dashboard.stats.total_listings', {
        defaultValue: 'Total de anúncios',
      }),
      value: listings.length.toString(),
      color: 'primary',
    },
    {
      icon: FiPlusCircle,
      label: t('dashboard.stats.active_listings', {
        defaultValue: 'Anúncios ativos',
      }),
      value: listings.filter((l) => l.status === 'ACTIVE').length.toString(),
      color: 'tertiary',
    },
    {
      icon: FiFilter,
      label: t('dashboard.stats.draft_listings', { defaultValue: 'Rascunhos' }),
      value: listings.filter((l) => l.status === 'DRAFT').length.toString(),
      color: 'warning',
    },
  ];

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
                key={item.id}
                onClick={() => setActiveTab(item.id as 'HOME' | 'LISTINGS')}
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
          {activeTab === 'LISTINGS' && isSeller ? (
            <>
              {/* Header */}
              <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 animate-fade-in">
                <div>
                  <h1 className="text-4xl font-bold text-white mb-2">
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

                <div className="flex items-center gap-4">
                  <Link
                    to="/dashboard/create-listing"
                    className="btn-primary px-6 py-3 rounded-xl font-bold text-base flex items-center gap-2"
                  >
                    <FiPlusCircle className="text-lg" />
                    {t('dashboard.cta.create_listing', {
                      defaultValue: 'Criar anúncio',
                    })}
                  </Link>

                  <div className="flex items-center gap-4 bg-white/5 p-2 pr-6 rounded-full border border-white/10">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary/20 bg-surface-800 flex items-center justify-center shrink-0 relative">
                      {user?.picture ? (
                        <img
                          src={user.picture}
                          alt={user.name}
                          className="w-full h-full object-cover relative z-10"
                          onError={(e) => {
                            (e.target as HTMLImageElement).classList.add(
                              'hidden'
                            );
                          }}
                        />
                      ) : null}
                      <FiUser className="text-xl text-surface-400 absolute" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white leading-none truncate">
                        {user?.name}
                      </p>
                      <p className="text-xs text-surface-500 truncate capitalize">
                        {user?.role?.toLowerCase() || 'Seller'}
                      </p>
                    </div>
                  </div>
                </div>
              </header>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 animate-slide-up [animation-delay:200ms]">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className={`p-3 bg-${stat.color}/10 rounded-2xl text-${stat.color}`}
                      >
                        <stat.icon className="text-2xl" />
                      </div>
                      <span className="text-xs font-bold text-surface-500 uppercase tracking-widest">
                        {stat.label}
                      </span>
                    </div>
                    <p className="text-3xl font-bold text-white">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Filter Bar */}
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mb-8 animate-slide-up [animation-delay:300ms]">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                  <h2 className="text-xl font-semibold text-white">
                    {t('dashboard.listings.title', {
                      defaultValue: 'Seus anúncios',
                    })}
                  </h2>
                  <div className="flex items-center gap-3">
                    <FiFilter className="text-surface-400" />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="bg-surface-950 border border-white/10 text-white rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-primary transition-colors appearance-none cursor-pointer"
                    >
                      <option value="ALL">
                        {t('dashboard.filter.all', {
                          defaultValue: 'Todos os status',
                        })}
                      </option>
                      <option value="DRAFT">Draft</option>
                      <option value="ACTIVE">
                        {t('dashboard.filter.active', {
                          defaultValue: 'Ativo',
                        })}
                      </option>
                      <option value="SOLD">
                        {t('dashboard.filter.sold', {
                          defaultValue: 'Vendido',
                        })}
                      </option>
                      <option value="INACTIVE">
                        {t('dashboard.filter.inactive', {
                          defaultValue: 'Inativo',
                        })}
                      </option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Listings Grid */}
              {loading ? (
                <div className="flex justify-center py-20 animate-pulse">
                  <p className="text-surface-400 text-lg">
                    {t('dashboard.loading', {
                      defaultValue: 'Carregando seus anúncios...',
                    })}
                  </p>
                </div>
              ) : filteredListings.length === 0 ? (
                <div className="bg-white/5 border border-dashed border-white/10 rounded-3xl p-16 text-center animate-slide-up">
                  <FiPackage className="text-5xl text-surface-500 mx-auto mb-4" />
                  <p className="text-surface-400 mb-6 text-lg">
                    {t('dashboard.empty', {
                      defaultValue:
                        'Nenhum anúncio encontrado com este filtro.',
                    })}
                  </p>
                  <button
                    onClick={() => setStatusFilter('ALL')}
                    className="text-primary hover:underline font-semibold"
                  >
                    {t('dashboard.clear_filter', {
                      defaultValue: 'Limpar filtros',
                    })}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up [animation-delay:400ms]">
                  {filteredListings.map((listing) => (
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
                          <span
                            className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${statusBadge(listing.status)}`}
                          >
                            {listing.status}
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
                        <p className="text-surface-400 text-sm mb-6 line-clamp-2 min-h-[40px]">
                          {listing.description}
                        </p>
                        <Link
                          to={`/dashboard/edit-listing/${listing.id}`}
                          className="btn-primary w-full py-2.5 rounded-xl text-sm font-semibold text-center block"
                        >
                          {t('dashboard.cta.edit', {
                            defaultValue: 'Editar detalhes',
                          })}
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] animate-fade-in">
              <Logo size="lg" />
              <p className="text-surface-400 text-lg mt-8 font-medium">
                {t('dashboard.buyer_welcome', {
                  defaultValue: 'Bem-vindo ao ParentHub!',
                })}
              </p>
            </div>
          )}
        </main>
      </div>
    </MainLayout>
  );
}

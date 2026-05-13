import { useEffect, useMemo, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/auth/auth.context';
import listingService from '@/services/listing/listing.service';
import type { ListingResponse } from '@/services/listing/listing.service';
import { FiPlusCircle, FiPackage, FiFilter } from 'react-icons/fi';

export default function SellerListingsPage() {
  const { user } = useAuth();
  const { getAccessTokenSilently } = useAuth0();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const isSeller = user?.role === 'SELLER';

  const [listings, setListings] = useState<ListingResponse[]>([]);
  const [loading, setLoading] = useState(isSeller);
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    if (!isSeller) {
      navigate('/dashboard');
      return;
    }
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
  }, [getAccessTokenSilently, isSeller, navigate]);

  const filteredListings = useMemo(() => {
    if (statusFilter === 'ALL') return listings;
    return listings.filter((l) => l.status === statusFilter);
  }, [statusFilter, listings]);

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
    <>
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
            <p className="text-3xl font-bold text-white">{stat.value}</p>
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
          <div className="flex items-center gap-4">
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

            <Link
              to="/dashboard/create-listing"
              className="btn-primary px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2"
            >
              <FiPlusCircle className="text-lg" />
              {t('dashboard.cta.create_listing', {
                defaultValue: 'Criar anúncio',
              })}
            </Link>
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
              defaultValue: 'Nenhum anúncio encontrado com este filtro.',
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
  );
}

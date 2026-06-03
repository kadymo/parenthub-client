import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  FiUsers,
  FiShoppingBag,
  FiBriefcase,
  FiClock,
  FiArrowRight,
  FiGrid,
} from 'react-icons/fi';
import { useAuth } from '@/context/auth/auth.context';
import {
  adminService,
  type AdminMetrics,
} from '@/services/admin/admin.service';
import { listingService } from '@/services/listing/listing.service';
import { AppError } from '@/services/errors/app-error/app-error.model';
import { AdminRoute } from '@/components/common/admin-route/admin-route.component';

export default function AdminDashboardPage() {
  const { t } = useTranslation();
  const { getToken } = useAuth();
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [categoriesCount, setCategoriesCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        const token = await getToken();
        const [metricsData, cats] = await Promise.all([
          adminService.getMetrics(token),
          listingService.getCategories()
        ]);
        setMetrics(metricsData);
        setCategoriesCount(cats.length);
      } catch (err) {
        if (AppError.isAppError(err)) {
          setError(err.message);
        } else {
          setError(t('error.generic_description'));
        }
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <AdminRoute>
        <div className="space-y-8 animate-pulse">
          <div className="h-10 w-64 bg-surface-800 rounded-lg mb-2" />
          <div className="h-6 w-96 bg-surface-800 rounded-lg" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="bg-surface-900 border border-white/5 rounded-2xl p-6 h-32"
              />
            ))}
          </div>
        </div>
      </AdminRoute>
    );
  }

  if (error) {
    return (
      <AdminRoute>
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-8 text-center">
          <p className="text-red-400 font-medium mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
          >
            {t('error.button_retry')}
          </button>
        </div>
      </AdminRoute>
    );
  }

  const metricCards = [
    {
      label: t('admin.dashboard.metrics.total_users'),
      value: metrics?.totalUsers || 0,
      icon: FiUsers,
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/10',
    },
    {
      label: t('admin.dashboard.metrics.total_buyers'),
      value: metrics?.totalBuyers || 0,
      icon: FiShoppingBag,
      color: 'text-green-400',
      bgColor: 'bg-green-400/10',
    },
    {
      label: t('admin.dashboard.metrics.total_sellers'),
      value: metrics?.totalSellers || 0,
      icon: FiBriefcase,
      color: 'text-purple-400',
      bgColor: 'bg-purple-400/10',
    },
    {
      label: t('admin.dashboard.metrics.pending_seller_requests'),
      value: metrics?.pendingSellerRequests || 0,
      icon: FiClock,
      color: 'text-amber-400',
      bgColor: 'bg-amber-400/10',
      link: '/dashboard/admin/seller-requests',
    },
    {
      label: t('admin.dashboard.metrics.categories', { defaultValue: 'Categorias' }),
      value: categoriesCount,
      icon: FiGrid,
      color: 'text-pink-400',
      bgColor: 'bg-pink-400/10',
      link: '/dashboard/admin/categories',
    },
  ];

  return (
    <AdminRoute>
      <div className="space-y-8 animate-fade-in">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight mb-2">
            Painel <span className="text-primary">admin</span>
          </h1>
          <p className="text-surface-400">{t('dashboard.subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {metricCards.map((card, index) => (
            <div
              key={index}
              className="bg-surface-900 border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-all group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl ${card.bgColor} ${card.color}`}>
                  <card.icon className="text-2xl" />
                </div>
                {card.link && (
                  <Link
                    to={card.link}
                    className="text-surface-500 hover:text-white transition-colors"
                  >
                    <FiArrowRight className="text-xl" />
                  </Link>
                )}
              </div>
              <div>
                <p className="text-surface-400 text-sm font-medium mb-1">
                  {card.label}
                </p>
                <h3 className="text-3xl font-bold text-white">{card.value}</h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminRoute>
  );
}

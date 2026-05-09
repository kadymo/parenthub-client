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
  FiStar,
} from 'react-icons/fi';

import { cn } from '@/utils/cn';

export function DashboardView() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();

  const menuItems = [
    { icon: FiHome, label: t('dashboard.menu.home'), active: true },
    { icon: FiSearch, label: t('dashboard.menu.explore'), active: false },
    { icon: FiCalendar, label: t('dashboard.menu.sessions'), active: false },
    {
      icon: FiMessageCircle,
      label: t('dashboard.menu.messages'),
      active: false,
    },
  ];

  return (
    <MainLayout>
      <div className="flex min-h-[calc(100vh-80px)] bg-secondary selection:bg-primary selection:text-white">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-64 bg-surface-950 border-r border-white/5 p-6 pt-10">
          <div className="mb-12">
            <Logo height={32} />
          </div>

          <nav className="flex-grow space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.label}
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

            <div className="flex items-center gap-4 bg-white/5 p-2 pr-6 rounded-full border border-white/10">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary/20 bg-surface-800 flex items-center justify-center shrink-0 relative">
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
                <FiUser className="text-xl text-surface-400 absolute" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white leading-none truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-surface-500 truncate">
                  {user?.role === 'PARENT'
                    ? t('dashboard.role.parent')
                    : t('dashboard.role.child')}
                </p>
              </div>
            </div>
          </header>

          {/* Quick Stats / Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 animate-slide-up [animation-delay:200ms]">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-primary/10 rounded-2xl text-primary">
                  <FiCalendar className="text-2xl" />
                </div>
                <span className="text-xs font-bold text-surface-500 uppercase tracking-widest">
                  {t('dashboard.stats.next_session')}
                </span>
              </div>
              <p className="text-2xl font-bold text-white mb-1">
                Amanhã, 14:00
              </p>
              <p className="text-sm text-surface-400">
                Com Mentor Carlos Silva
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-tertiary/10 rounded-2xl text-tertiary">
                  <FiMessageCircle className="text-2xl" />
                </div>
                <span className="text-xs font-bold text-surface-500 uppercase tracking-widest">
                  {t('dashboard.stats.messages')}
                </span>
              </div>
              <p className="text-2xl font-bold text-white mb-1">4 novas</p>
              <p className="text-sm text-surface-400">Clique para responder</p>
            </div>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-warning/10 rounded-2xl text-warning">
                  <FiStar className="text-2xl" />
                </div>
                <span className="text-xs font-bold text-surface-500 uppercase tracking-widest">
                  {t('dashboard.stats.rating')}
                </span>
              </div>
              <p className="text-2xl font-bold text-white mb-1">4.9/5.0</p>
              <p className="text-sm text-surface-400">Baseado em 12 conexões</p>
            </div>
          </div>

          {/* Recommendation Area */}
          <div className="relative overflow-hidden bg-primary/10 border border-primary/20 rounded-3xl p-8 md:p-12 animate-slide-up [animation-delay:400ms]">
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-primary/20 rounded-full blur-3xl" />

            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="text-center lg:text-left">
                <h3 className="text-2xl font-bold text-white mb-3">
                  {t('dashboard.promo.title')}
                </h3>
                <p className="text-surface-300 text-lg max-w-xl mb-6">
                  {t('dashboard.promo.description')}
                </p>
                <button className="btn-primary px-8 py-3 rounded-xl font-bold text-lg">
                  {t('dashboard.promo.cta')}
                </button>
              </div>
              <div className="hidden lg:block">
                <Logo width={180} className="opacity-40 brightness-0 invert" />
              </div>
            </div>
          </div>
        </main>
      </div>
    </MainLayout>
  );
}

import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/auth/auth.context';
import { Logo } from '@/components/common/logo/logo.component';
import {
  FiUser,
  FiSettings,
  FiLogOut,
  FiHome,
  FiSearch,
  FiPlus,
  FiMenu,
  FiX,
} from 'react-icons/fi';
import { cn } from '@/utils/cn';
import { FEATURE_FLAGS } from '@/utils/feature-flags';
import { useDashboardMenuItems } from '@/hooks/use-dashboard-menu-items.hook';
import { UserRole } from '@/types/user-role.enum';
import { formatUsername } from '@/utils/format-username';

export function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const dashboardItems = useDashboardMenuItems();

  const isInDashboard = location.pathname.startsWith('/dashboard');

  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  const navItems = [
    {
      icon: FiHome,
      label: 'Dashboard',
      active: location.pathname.startsWith('/dashboard'),
      show: isAuthenticated,
      to: '/dashboard',
    },
    {
      icon: FiSearch,
      label: t('dashboard.menu.explore', {
        defaultValue: 'Explorar Mentores',
      }),
      active: location.pathname.startsWith('/marketplace'),
      show: true,
      to: '/marketplace',
    },
  ];

  // Highest role priority:
  // ADMIN > SELLER > BUYER
  const highestRole = user?.role?.includes(UserRole.ADMIN)
      ? UserRole.ADMIN
      : user?.role?.includes(UserRole.SELLER)
          ? UserRole.SELLER
          : user?.role?.includes(UserRole.BUYER)
              ? UserRole.BUYER
              : null;

  console.log(JSON.stringify(user));

  return (
      <header className="sticky top-0 z-[60] w-full bg-secondary/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-[1920px] mx-auto px-6 md:px-10 h-20 flex items-center justify-between">
          <div className="flex items-center gap-12">
            <Link to="/" className="relative z-[70]">
              <Logo size="md" />
            </Link>

            <nav className="hidden lg:flex items-center gap-2">
              {navItems
                  .filter((i) => i.show)
                  .map((item) => (
                      <Link
                          key={item.label}
                          to={item.to}
                          className={cn(
                              'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200',
                              item.active
                                  ? 'text-primary bg-primary/10'
                                  : 'text-surface-400 hover:text-white hover:bg-white/5'
                          )}
                      >
                        <item.icon className="text-lg" />
                        {item.label}
                      </Link>
                  ))}
            </nav>
          </div>

          <div className="flex items-center gap-6">
            {isAuthenticated ? (
                <>
                  <div className="hidden md:flex items-center gap-4 border-r border-white/10 pr-6">
                    {(highestRole === UserRole.SELLER ||
                            highestRole === UserRole.ADMIN) &&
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

                  <div className="relative hidden lg:block">
                    <button
                        onClick={() =>
                            setIsProfileMenuOpen((prev) => !prev)
                        }
                        className="flex items-center gap-3 bg-white/5 p-1.5 pr-4 rounded-full border border-white/10 hover:bg-white/10 transition-all"
                    >
                      <div className="w-9 h-9 rounded-full overflow-hidden border border-primary/20 bg-surface-800 flex items-center justify-center shrink-0 relative">
                        {user?.picture ? (
                            <img
                                src={user.picture}
                                alt={user.name}
                                className="w-full h-full object-cover relative z-10"
                                onError={(e) => {
                                  (
                                      e.target as HTMLImageElement
                                  ).classList.add('hidden');
                                }}
                            />
                        ) : null}

                        <FiUser className="text-lg text-surface-400 absolute" />
                      </div>

                      <div className="hidden sm:block min-w-0 text-left">
                        <p className="text-xs font-bold text-white leading-none truncate">
                          {formatUsername(user?.name)}
                        </p>

                        <p className="text-[10px] text-surface-500 truncate uppercase tracking-wider mt-0.5">
                          {highestRole === UserRole.ADMIN
                              ? 'Administrador'
                              : highestRole === UserRole.SELLER
                                  ? t('dashboard.role.parent')
                                  : t('dashboard.role.child')}
                        </p>
                      </div>
                    </button>

                    {isProfileMenuOpen && (
                        <div className="absolute right-0 top-[calc(100%+12px)] w-64 bg-secondary border border-white/10 rounded-3xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                          <div className="p-4 border-b border-white/10">
                            <p className="text-sm font-bold text-white truncate">
                              {formatUsername(user?.name)}
                            </p>

                            <p className="text-xs text-surface-500">
                              {user?.email}
                            </p>
                          </div>

                          <div className="p-2">
                            <Link
                                to="/dashboard/profile"
                                onClick={() =>
                                    setIsProfileMenuOpen(false)
                                }
                                className="flex items-center gap-3 px-4 py-3 rounded-2xl text-surface-300 hover:bg-white/5 hover:text-white transition-all"
                            >
                              <FiUser className="text-lg" />
                              Profile
                            </Link>

                            <button
                                onClick={() => {
                                  setIsProfileMenuOpen(false);
                                  logout();
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-error/70 hover:bg-error/10 hover:text-error transition-all"
                            >
                              <FiLogOut className="text-lg" />
                              {t('dashboard.menu.logout')}
                            </button>
                          </div>
                        </div>
                    )}
                  </div>
                </>
            ) : (
                <Link
                    to="/login"
                    className="btn-primary px-6 py-2 rounded-xl font-bold text-sm"
                >
                  {t('common.login', {
                    defaultValue: 'Entrar',
                  })}
                </Link>
            )}

            <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden relative z-[70] p-2 text-white hover:bg-white/5 rounded-xl transition-colors"
                aria-label="Toggle menu"
            >
              {isMenuOpen ? (
                  <FiX size={28} />
              ) : (
                  <FiMenu size={28} />
              )}
            </button>
          </div>
        </div>

        <div
            className={cn(
                'fixed inset-0 z-[60] lg:hidden transition-all duration-300',
                isMenuOpen
                    ? 'visible'
                    : 'invisible pointer-events-none'
            )}
        >
          <div
              className={cn(
                  'absolute inset-0 bg-secondary/95 backdrop-blur-xl transition-opacity duration-300',
                  isMenuOpen ? 'opacity-100' : 'opacity-0'
              )}
              onClick={closeMenu}
          />

          <div
              className={cn(
                  'absolute right-0 top-0 h-screen w-full sm:w-[400px] bg-secondary border-l border-white/5 p-8 pt-24 flex flex-col gap-8 transition-transform duration-300 shadow-2xl',
                  isMenuOpen
                      ? 'translate-x-0'
                      : 'translate-x-full'
              )}
          >
            {isAuthenticated && (
                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-3xl border border-white/10 mb-4">
                  <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-primary/20 bg-surface-800 flex items-center justify-center shrink-0 relative">
                    {user?.picture ? (
                        <img
                            src={user.picture}
                            alt={user.name}
                            className="w-full h-full object-cover relative z-10"
                        />
                    ) : null}

                    <FiUser className="text-2xl text-surface-400 absolute" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-lg font-bold text-white truncate">
                      {formatUsername(user?.name)}
                    </p>

                    <p className="text-sm text-surface-500 uppercase tracking-widest font-medium">
                      {highestRole?.toLowerCase() || 'user'}
                    </p>
                  </div>
                </div>
            )}

            <div className="space-y-4">
              <p className="text-[10px] font-black text-surface-600 uppercase tracking-[0.2em] px-4">
                Navegação Principal
              </p>

              <nav className="flex flex-col gap-2">
                {navItems
                    .filter((i) => i.show)
                    .map((item) => (
                        <Link
                            key={item.label}
                            to={item.to}
                            onClick={closeMenu}
                            className={cn(
                                'flex items-center gap-4 px-6 py-4 rounded-2xl text-lg font-bold transition-all',
                                item.active
                                    ? 'bg-primary text-secondary'
                                    : 'text-surface-400 hover:bg-white/5 hover:text-white'
                            )}
                        >
                          <item.icon className="text-2xl" />
                          {item.label}
                        </Link>
                    ))}
              </nav>
            </div>

            {isAuthenticated && isInDashboard && (
                <div className="space-y-4">
                  <p className="text-[10px] font-black text-surface-600 uppercase tracking-[0.2em] px-4">
                    Dashboard
                  </p>

                  <nav className="flex flex-col gap-2">
                    {dashboardItems
                        .filter((i) => i.show)
                        .map((item) => (
                            <Link
                                key={item.label}
                                to={item.to}
                                onClick={closeMenu}
                                className={cn(
                                    'flex items-center gap-4 px-6 py-4 rounded-2xl text-lg font-bold transition-all',
                                    location.pathname === item.to
                                        ? 'bg-primary/20 text-primary border border-primary/20'
                                        : 'text-surface-400 hover:bg-white/5 hover:text-white'
                                )}
                            >
                              <item.icon className="text-2xl" />
                              {item.label}
                            </Link>
                        ))}
                  </nav>
                </div>
            )}

            <div className="mt-auto space-y-4">
              {isAuthenticated && (
                  <>
                    <button className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-lg font-bold text-surface-400 hover:bg-white/5 hover:text-white transition-all">
                      <FiSettings className="text-2xl" />
                      {t('dashboard.menu.settings')}
                    </button>

                    <button
                        onClick={logout}
                        className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-lg font-bold text-error/70 hover:bg-error/10 hover:text-error transition-all"
                    >
                      <FiLogOut className="text-2xl" />
                      {t('dashboard.menu.logout')}
                    </button>
                  </>
              )}
            </div>
          </div>
        </div>
      </header>
  );
}
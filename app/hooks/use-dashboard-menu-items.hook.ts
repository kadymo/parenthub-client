import { useMemo, type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/auth/auth.context';
import { FiPackage, FiHome } from 'react-icons/fi';

export interface MenuItem {
  to: string;
  icon: ComponentType<{ className?: string }>;
  label: string;
  show: boolean;
  end?: boolean;
}

export function useDashboardMenuItems() {
  const { user } = useAuth();
  const { t } = useTranslation();

  const isSeller = user?.role === 'SELLER';

  const menuItems = useMemo(() => {
    const items: MenuItem[] = [
      {
        to: '/dashboard',
        icon: FiHome,
        label: t('dashboard.menu.home', { defaultValue: 'Início' }),
        show: true,
        end: true,
      },
    ];

    if (isSeller) {
      items.push({
        to: '/dashboard/listings',
        icon: FiPackage,
        label: t('dashboard.listings.title', { defaultValue: 'Seus anúncios' }),
        show: true,
      });
    }

    return items;
  }, [isSeller, t]);

  return menuItems;
}

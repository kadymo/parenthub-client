import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/auth/auth.context';
import { DashboardMenuFactory } from '@/features/dashboard/factories/dashboard-menu.factory';
import { type MenuItem } from '@/features/dashboard/models/dashboard-menu.model';

export type { MenuItem };

export function useDashboardMenuItems() {
  const { user } = useAuth();
  const { t } = useTranslation();

  return useMemo(() => {
    console.log(`TOMO CHAAAAAN ${JSON.stringify(user)}`)
    const strategy = DashboardMenuFactory.getStrategy(user?.role);
    return strategy.getMenuItems(t);
  }, [user?.role, t]);
}

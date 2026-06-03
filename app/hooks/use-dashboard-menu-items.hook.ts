import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/auth/auth.context';
import { DashboardMenuFactory } from '@/features/dashboard/factories/dashboard-menu.factory';
import { type MenuItem } from '@/features/dashboard/models/dashboard-menu.model';
import { UserRole } from '~/types/user-role.enum';

export type { MenuItem };

export function useDashboardMenuItems() {
  const { user } = useAuth();
  const { t } = useTranslation();

  return useMemo(() => {
    const rawRoles = user?.role || [];
    const rolesArray = Array.isArray(rawRoles) ? rawRoles : [rawRoles];
    const normalizedRoles = rolesArray.map((r) => String(r).toUpperCase());

    let highestRole: UserRole | null = null;

    if (normalizedRoles.includes('ADMIN')) {
      highestRole = UserRole.ADMIN;
    } else if (normalizedRoles.includes('SELLER')) {
      highestRole = UserRole.SELLER;
    } else if (normalizedRoles.includes('BUYER')) {
      highestRole = UserRole.BUYER;
    }

    const strategy = DashboardMenuFactory.getStrategy(highestRole || undefined);
    return strategy.getMenuItems(t, normalizedRoles);
  }, [user, t]);
}

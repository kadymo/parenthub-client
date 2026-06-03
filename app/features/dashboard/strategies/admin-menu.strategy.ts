import { FiShield, FiUserCheck, FiGrid, FiPackage, FiTag } from 'react-icons/fi';
import { BaseMenuStrategy } from './base-menu.strategy';
import { type MenuItem } from '../models/dashboard-menu.model';
import { MdPendingActions } from 'react-icons/md';

export class AdminMenuStrategy extends BaseMenuStrategy {
  getMenuItems(
    t: (key: string, options?: Record<string, unknown>) => string,
    roles: string[] = []
  ): MenuItem[] {
    const items = this.getBaseItems(t);
    const normalizedRoles = roles.map((r) => String(r).toUpperCase());

    // Only show Seller items if the user actually has the SELLER role
    if (normalizedRoles.includes('SELLER')) {
      items.push({
        to: '/dashboard/listings',
        icon: FiPackage,
        label: t('dashboard.listings.title', { defaultValue: 'Seus anúncios' }),
        show: true,
      });
      items.push({
        to: '/dashboard/offers',
        icon: FiTag,
        label: t('dashboard.menu.offers', { defaultValue: 'Propostas' }),
        show: true,
      });
    }

    // Admin Items
    if (normalizedRoles.includes('ADMIN')) {
      items.push(
        {
          to: '/dashboard/admin',
          icon: FiShield,
          label: t('admin.dashboard.title', { defaultValue: 'Painel Admin' }),
          show: true,
          end: true,
        },
        {
          to: '/dashboard/admin/listings',
          icon: MdPendingActions,
          label: t('admin.listings.title', { defaultValue: 'Draft Listing' }),
          show: true,
        },
        {
          to: '/dashboard/admin/seller-requests',
          icon: FiUserCheck,
          label: t('admin.seller_requests.title', {
            defaultValue: 'Solicitações',
          }),
          show: true,
        },
        {
          to: '/dashboard/admin/categories',
          icon: FiGrid,
          label: t('admin.categories.title', { defaultValue: 'Categorias' }),
          show: true,
        }
      );
    }
    return items;
  }
}

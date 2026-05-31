import { FiPackage, FiInbox } from 'react-icons/fi';
import { BaseMenuStrategy } from './base-menu.strategy';
import { type MenuItem } from '../models/dashboard-menu.model';

export class SellerMenuStrategy extends BaseMenuStrategy {
  getMenuItems(
    t: (key: string, options?: Record<string, unknown>) => string
  ): MenuItem[] {
    const items = this.getBaseItems(t);
    items.push({
      to: '/dashboard/listings',
      icon: FiPackage,
      label: t('dashboard.listings.title', { defaultValue: 'Seus anúncios' }),
      show: true,
    });
    items.push({
      to: '/dashboard/offers',
      icon: FiInbox,
      label: t('dashboard.offers.title', { defaultValue: 'Propostas' }),
      show: true,
    });
    return items;
  }
}

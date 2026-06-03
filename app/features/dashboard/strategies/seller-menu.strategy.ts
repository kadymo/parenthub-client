import { FiPackage, FiTag, FiShoppingBag, FiStar } from 'react-icons/fi';
import { BaseMenuStrategy } from './base-menu.strategy';
import { type MenuItem } from '../models/dashboard-menu.model';

export class SellerMenuStrategy extends BaseMenuStrategy {
  getMenuItems(
    t: (key: string, options?: Record<string, unknown>) => string,
    roles: string[] = []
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
      icon: FiTag,
      label: t('dashboard.menu.offers', { defaultValue: 'Propostas' }),
      show: true,
    });
    items.push({
      to: '/dashboard/orders',
      icon: FiShoppingBag,
      label: t('seller.orders.menu_label', { defaultValue: 'Vendas' }),
      show: true,
    });
    items.push({
      to: '/dashboard/reviews',
      icon: FiStar,
      label: t('seller.reviews.menu_label', { defaultValue: 'Avaliações' }),
      show: true,
    });
    return items;
  }
}

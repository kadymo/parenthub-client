import { FiShield, FiUserCheck, FiGrid, FiPackage, FiTag, FiShoppingBag, FiStar } from 'react-icons/fi';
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

    // Add separator between Base items and Marketplace items
    items.push({
      to: 'separator-marketplace',
      icon: () => null,
      label: '',
      show: true,
      isSeparator: true,
    });

    // Only show Seller items if the user actually has the SELLER role
    if (normalizedRoles.includes('SELLER')) {
      items.push({
        to: '/dashboard/listings',
        icon: FiPackage,
        label: t('dashboard.listings.title', { defaultValue: 'Seus anúncios' }),
        show: true,
      });
      items.push({
        to: '/dashboard/offers-received',
        icon: FiTag,
        label: t('dashboard.menu.offers_received', {
          defaultValue: 'Propostas recebidas',
        }),
        show: true,
      });
    }

    // Always add Propostas enviadas and Meus Pedidos for BUYER, SELLER, and ADMIN
    items.push({
      to: '/dashboard/offers-sent',
      icon: FiTag,
      label: t('buyer.offers_sent.menu_label', {
        defaultValue: 'Propostas enviadas',
      }),
      show: true,
    });

    items.push({
      to: '/dashboard/orders',
      icon: FiShoppingBag,
      label: t('buyer.orders.menu_label', { defaultValue: 'Meus Pedidos' }),
      show: true,
    });

    items.push({
      to: '/dashboard/reviews',
      icon: FiStar,
      label: t('seller.reviews.menu_label', { defaultValue: 'Avaliações' }),
      show: true,
    });

    // Admin Items
    if (normalizedRoles.includes('ADMIN')) {
      items.push({
        to: 'separator-admin',
        icon: () => null,
        label: '',
        show: true,
        isSeparator: true,
      });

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

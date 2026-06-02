import {FiShield, FiUserCheck, FiGrid, FiPackage, FiInbox} from 'react-icons/fi';
import {BaseMenuStrategy} from './base-menu.strategy';
import {type MenuItem} from '../models/dashboard-menu.model';
import {AiTwotoneInsurance} from "react-icons/ai";

export class AdminMenuStrategy extends BaseMenuStrategy {
    getMenuItems(
        t: (key: string, options?: Record<string, unknown>) => string
    ): MenuItem[] {
        const items = this.getBaseItems(t);
        console.log(`AAAAAAAAAAAAAAA ${items}`)
        items.push({
                to: '/dashboard/admin',
                icon: FiShield,
                label: t('admin.dashboard.title', {defaultValue: 'Painel Admin'}),
                show: true,
                end: true,
            },
            {
                to: '/dashboard/admin/listings',
                icon: AiTwotoneInsurance,
                label: t('admin.listings.title', {defaultValue: 'Draft Listing'}),
                show: true,
            },
            {
                to: '/dashboard/admin/seller-requests',
                icon: FiUserCheck,
                label: t('admin.seller_requests.title', {defaultValue: 'Solicitações'}),
                show: true,
            },
            {
                to: '/dashboard/admin/categories',
                icon: FiGrid,
                label: t('admin.categories.title', {defaultValue: 'Categorias'}),
                show: true,
            },
            {
                to: '/dashboard/listings',
                icon: FiPackage,
                label: t('dashboard.listings.title', { defaultValue: 'Seus anúncios' }),
                show: true,
            },
            {
                to: '/dashboard/offers',
                icon: FiInbox,
                label: t('dashboard.offers.title', { defaultValue: 'Propostas' }),
                show: true,
            },
        );
        return items;
    }
}

import {FiShield} from 'react-icons/fi';
import {BaseMenuStrategy} from './base-menu.strategy';
import {type MenuItem} from '../models/dashboard-menu.model';
import {AiTwotoneInsurance} from "react-icons/ai";

export class AdminMenuStrategy extends BaseMenuStrategy {
    getMenuItems(
        t: (key: string, options?: Record<string, unknown>) => string
    ): MenuItem[] {
        const items = this.getBaseItems(t);
        items.push({
                to: '/dashboard/admin',
                icon: FiShield,
                label: t('admin.dashboard.title', {defaultValue: 'Painel Admin'}),
                show: true,
            },
            {
                to: '/dashboard/admin/listings',
                icon: AiTwotoneInsurance,
                label: t('admin.listings.title', {defaultValue: 'Draft Listing'}),
                show: true,
            },
        );
        return items;
    }
}

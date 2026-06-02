import {useMemo} from 'react';
import {useTranslation} from 'react-i18next';
import {useAuth} from '@/context/auth/auth.context';
import {DashboardMenuFactory} from '@/features/dashboard/factories/dashboard-menu.factory';
import {type MenuItem} from '@/features/dashboard/models/dashboard-menu.model';
import {UserRole} from "~/types/user-role.enum";

export type {MenuItem};

export function useDashboardMenuItems() {
    const {user} = useAuth();
    const {t} = useTranslation();

    return useMemo(() => {
        console.log(`TOMO CHAAAAAN ${JSON.stringify(user)}`)
        const highestRole = user?.role?.includes(UserRole.ADMIN)
            ? UserRole.ADMIN
            : user?.role?.includes(UserRole.SELLER)
                ? UserRole.SELLER
                : user?.role?.includes(UserRole.BUYER)
                    ? UserRole.BUYER
                    : null;
        const strategy = DashboardMenuFactory.getStrategy(highestRole);
        return strategy.getMenuItems(t);
    }, [user, t]);
}

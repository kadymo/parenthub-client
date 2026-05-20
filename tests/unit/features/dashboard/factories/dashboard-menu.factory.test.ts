import { expect, it, describe } from '@jest/globals';
import { DashboardMenuFactory } from '@/features/dashboard/factories/dashboard-menu.factory';
import { BuyerMenuStrategy } from '@/features/dashboard/strategies/buyer-menu.strategy';
import { SellerMenuStrategy } from '@/features/dashboard/strategies/seller-menu.strategy';
import { AdminMenuStrategy } from '@/features/dashboard/strategies/admin-menu.strategy';
import { UserRole } from '@/types/user-role.enum';

describe('DashboardMenuFactory', () => {
  it('should return BuyerMenuStrategy for BUYER role', () => {
    const strategy = DashboardMenuFactory.getStrategy(UserRole.BUYER);
    expect(strategy).toBeInstanceOf(BuyerMenuStrategy);
  });

  it('should return SellerMenuStrategy for SELLER role', () => {
    const strategy = DashboardMenuFactory.getStrategy(UserRole.SELLER);
    expect(strategy).toBeInstanceOf(SellerMenuStrategy);
  });

  it('should return AdminMenuStrategy for ADMIN role', () => {
    const strategy = DashboardMenuFactory.getStrategy(UserRole.ADMIN);
    expect(strategy).toBeInstanceOf(AdminMenuStrategy);
  });

  it('should return BuyerMenuStrategy by default or unknown role', () => {
    const strategy = DashboardMenuFactory.getStrategy('UNKNOWN');
    expect(strategy).toBeInstanceOf(BuyerMenuStrategy);
  });
});

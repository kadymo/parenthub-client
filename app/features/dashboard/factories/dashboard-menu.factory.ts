import { UserRole } from '../../../types/user-role.enum';
import { type DashboardMenuStrategy } from '../models/dashboard-menu.model';
import { BuyerMenuStrategy } from '../strategies/buyer-menu.strategy';
import { SellerMenuStrategy } from '../strategies/seller-menu.strategy';
import { AdminMenuStrategy } from '../strategies/admin-menu.strategy';

export class DashboardMenuFactory {
  static getStrategy(role?: string): DashboardMenuStrategy {
    console.log(`HEEEEEEEEEEEEEEEEEEEERE ${role}`)
    switch (role) {
      case UserRole.ADMIN:
        return new AdminMenuStrategy();
      case UserRole.SELLER:
        return new SellerMenuStrategy();
      case UserRole.BUYER:
      default:
        return new BuyerMenuStrategy();
    }
  }
}

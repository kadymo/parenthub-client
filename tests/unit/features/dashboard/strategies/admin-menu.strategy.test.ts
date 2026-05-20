import { expect, it, describe } from '@jest/globals';
import { AdminMenuStrategy } from '@/features/dashboard/strategies/admin-menu.strategy';

describe('AdminMenuStrategy', () => {
  it('should return base items plus admin dashboard', () => {
    const strategy = new AdminMenuStrategy();
    const t = (key: string) => key;

    const items = strategy.getMenuItems(t);

    expect(items).toHaveLength(2);
    expect(items[0].to).toBe('/dashboard');
    expect(items[1].to).toBe('/dashboard/admin');
    expect(items[1].label).toBe('admin.dashboard.title');
  });
});

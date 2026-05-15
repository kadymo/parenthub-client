import { jest } from '@jest/globals';
import {
  type MenuItem,
  type DashboardMenuStrategy,
} from '@/features/dashboard/models/dashboard-menu.model';

export const mockDashboardMenuStrategy: jest.Mocked<DashboardMenuStrategy> = {
  getMenuItems: jest.fn(() => [] as MenuItem[]),
};

export const mockMenuItems: MenuItem[] = [
  {
    to: '/dashboard',
    icon: () => null,
    label: 'Home',
    show: true,
    end: true,
  },
];

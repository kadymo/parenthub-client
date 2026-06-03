import { type ComponentType } from 'react';

export interface MenuItem {
  to: string;
  icon: ComponentType<{ className?: string }>;
  label: string;
  show: boolean;
  end?: boolean;
  isSeparator?: boolean;
}

export interface DashboardMenuStrategy {
  getMenuItems(
    t: (key: string, options?: Record<string, unknown>) => string,
    roles?: string[]
  ): MenuItem[];
}

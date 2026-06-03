import { NavLink, Outlet } from 'react-router';

import { MainLayout } from '@/layouts/main-layout/main-layout.layout';
import { ProtectedRoute } from '@/components/common/protected-route/protected-route.component';
import { cn } from '@/utils/cn';

import {
  useDashboardMenuItems,
  type MenuItem,
} from '@/hooks/use-dashboard-menu-items.hook';

function DashboardLayoutContent() {
  const menuItems: MenuItem[] = useDashboardMenuItems();

  return (
    <MainLayout>
      <div className="flex min-h-[calc(100vh-80px)] bg-secondary selection:bg-primary selection:text-white">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-80 shrink-0 bg-surface-950 border-r border-white/5 p-6 pt-10">
          <nav className="flex-grow space-y-2">
            {menuItems.map((item) => {
              if (item.isSeparator) {
                return (
                  <div
                    key={item.to}
                    className="border-t border-white/5 my-4"
                  />
                );
              }
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 group',
                      isActive
                        ? 'bg-primary text-secondary'
                        : 'text-surface-400 hover:bg-white/5 hover:text-white'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.icon
                        className={cn(
                          'text-xl shrink-0',
                          isActive ? 'text-secondary' : 'group-hover:text-primary'
                        )}
                      />
                      {item.label}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-grow p-6 md:p-10 lg:p-12 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </MainLayout>
  );
}

export default function DashboardLayout() {
  return (
    <ProtectedRoute>
      <DashboardLayoutContent />
    </ProtectedRoute>
  );
}

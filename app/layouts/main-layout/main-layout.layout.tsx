import type { ReactNode } from 'react';
import { Logo } from '@/components/common/logo/logo.component';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen bg-background transition-colors duration-300">
      <header className="bg-background border-b border-border sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex-shrink-0 flex items-center">
              <Logo height={40} />
            </div>
            <nav className="flex items-center space-x-8">
              <a
                href="/"
                className="text-surface-600 hover:text-primary font-medium transition-colors"
              >
                Home
              </a>
              <button
                className="p-2 rounded-full hover:bg-surface-100 transition-colors"
                aria-label="Toggle theme"
              >
                {/* Ícone de tema poderia ir aqui */}
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-grow">{children}</main>

      <footer className="bg-surface-50 dark:bg-surface-900 border-t border-border py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-surface-500 text-sm">
            © {new Date().getFullYear()} ParentHub. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

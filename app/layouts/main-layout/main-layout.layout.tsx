import type { ReactNode } from 'react';
import { Footer } from '@/components/common/footer/footer.component';

interface MainLayoutProps {
  children: ReactNode;
  showFooter?: boolean;
}

export function MainLayout({ children, showFooter = true }: MainLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen bg-background transition-colors duration-300 font-sans">
      <main className="flex-grow flex flex-col">{children}</main>
      {showFooter && <Footer />}
    </div>
  );
}

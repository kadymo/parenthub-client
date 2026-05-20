import type { ReactNode } from 'react';
import { Footer } from '@/components/common/footer/footer.component';
import { Header } from '@/components/layout/header/header.component';

interface MainLayoutProps {
  children: ReactNode;
  showFooter?: boolean;
  showHeader?: boolean;
}

export function MainLayout({
  children,
  showFooter = true,
  showHeader = true,
}: MainLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen bg-background transition-colors duration-300 font-sans">
      {showHeader && <Header />}
      <main className="flex-grow flex flex-col">{children}</main>
      {showFooter && <Footer />}
    </div>
  );
}

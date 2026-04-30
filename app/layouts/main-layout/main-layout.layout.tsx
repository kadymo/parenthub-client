import type { ReactNode } from 'react';
import { Footer } from '@/components/common/footer/footer.component';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen bg-background transition-colors duration-300 font-sans">
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
}

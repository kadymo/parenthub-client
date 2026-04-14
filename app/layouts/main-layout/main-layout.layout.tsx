import type { ReactNode } from "react";
import { Logo } from "@/components/common/logo/logo.component";

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex-shrink-0 flex items-center">
              <Logo height={48} />
            </div>
            <nav className="flex space-x-4">
              <a href="/" className="text-gray-500 hover:text-gray-700">Home</a>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        {children}
      </main>

      <footer className="bg-gray-50 border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-500">
          <p>© {new Date().getFullYear()} Salt Daddy. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}

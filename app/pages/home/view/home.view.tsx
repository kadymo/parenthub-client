import { MainLayout } from '@/layouts/main-layout/main-layout.layout';
import { Logo } from '@/components/common/logo/logo.component';
import type { Resource } from '../types/home.types';

interface HomeViewProps {
  resources: Resource[];
}

export function HomeView({ resources }: HomeViewProps) {
  return (
    <MainLayout>
      <main className="flex items-center justify-center py-20 px-4">
        <div className="flex-1 flex flex-col items-center gap-20 min-h-0">
          <header className="flex flex-col items-center gap-10">
            <div className="p-4 bg-surface-50 dark:bg-surface-900 rounded-2xl shadow-soft">
              <Logo height={100} />
            </div>
            <div className="space-y-4 text-center">
              <h1 className="text-4xl font-bold tracking-tight text-surface-950 dark:text-white">
                Welcome to ParentHub
              </h1>
              <p className="text-lg text-surface-500 max-w-xl">
                Configure seu projeto seguindo uma arquitetura escalável e
                organizada.
              </p>
            </div>
          </header>

          <div className="max-w-md w-full">
            <nav className="rounded-3xl border border-border p-8 bg-background shadow-soft space-y-6">
              <p className="text-sm uppercase tracking-wider text-surface-400 text-center font-bold">
                Recursos Úteis
              </p>
              <ul className="divide-y divide-border">
                {resources.map(({ href, text, icon }) => (
                  <li key={href}>
                    <a
                      className="group flex items-center justify-between py-4 text-surface-700 dark:text-surface-200 hover:text-primary transition-all hover:translate-x-1"
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-2xl group-hover:scale-110 transition-transform">
                          {icon}
                        </span>
                        <span className="font-semibold text-lg">{text}</span>
                      </div>
                      <span className="text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                        →
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </main>
    </MainLayout>
  );
}

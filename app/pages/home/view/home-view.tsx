import { MainLayout } from "@/layouts/MainLayout";
import type { Resource } from "../types/home.types";

interface HomeViewProps {
  resources: Resource[];
}

export function HomeView({ resources }: HomeViewProps) {
  return (
    <MainLayout>
      <main className="flex items-center justify-center pt-16 pb-4">
        <div className="flex-1 flex flex-col items-center gap-16 min-h-0">
          <header className="flex flex-col items-center gap-9">
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">
              Bem-vindo ao <span className="text-indigo-600">Salt Daddy</span>
            </h1>
            <p className="text-xl text-gray-500 max-w-2xl text-center">
              Configure seu projeto seguindo uma arquitetura escalável e organizada.
            </p>
          </header>
          
          <div className="max-w-[300px] w-full space-y-6 px-4">
            <nav className="rounded-3xl border border-gray-200 p-6 dark:border-gray-700 space-y-4 shadow-sm bg-white">
              <p className="leading-6 text-gray-700 dark:text-gray-200 text-center font-medium">
                Recursos Úteis
              </p>
              <ul className="divide-y divide-gray-100">
                {resources.map(({ href, text, icon }) => (
                  <li key={href}>
                    <a
                      className="group flex items-center gap-3 self-stretch py-3 leading-normal text-indigo-600 hover:text-indigo-800 transition-colors"
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span className="text-xl">{icon}</span>
                      <span className="font-medium">{text}</span>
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

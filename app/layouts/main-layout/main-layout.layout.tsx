import type { ReactNode } from 'react';
import { Logo } from '@/components/common/logo/logo.component';
import { useTranslation } from 'react-i18next';
import { FiTwitter, FiInstagram, FiLinkedin, FiHeart } from 'react-icons/fi';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col min-h-screen bg-background transition-colors duration-300 font-sans">
      <main className="flex-grow">{children}</main>

      <footer className="bg-surface-950 text-surface-400 pt-32 pb-12 border-t border-white/5">
        <div className="max-w-container mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-24">
            <div className="col-span-1 md:col-span-1 space-y-8">
              <Logo height={40} />
              <p className="text-lg leading-relaxed">
                {t('home.subtitle_styled').replace(/<[^>]*>/g, '')}
              </p>
            </div>

            <div className="space-y-8">
              <h4 className="text-white font-bold text-xl tracking-tight">
                Plataforma
              </h4>
              <ul className="space-y-4">
                <li>
                  <a
                    href="#features"
                    className="hover:text-primary transition-colors text-lg"
                  >
                    {t('home.nav.features')}
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    className="hover:text-primary transition-colors text-lg"
                  >
                    {t('home.nav.howItWorks')}
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-primary transition-colors text-lg"
                  >
                    Preços
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-8">
              <h4 className="text-white font-bold text-xl tracking-tight">
                Suporte
              </h4>
              <ul className="space-y-4">
                <li>
                  <a
                    href="#"
                    className="hover:text-primary transition-colors text-lg"
                  >
                    Central de Ajuda
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-primary transition-colors text-lg"
                  >
                    Segurança
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-primary transition-colors text-lg"
                  >
                    Contato
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-8">
              <h4 className="text-white font-bold text-xl tracking-tight">
                Legal
              </h4>
              <ul className="space-y-4">
                <li>
                  <a
                    href="#"
                    className="hover:text-primary transition-colors text-lg"
                  >
                    Privacidade
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-primary transition-colors text-lg"
                  >
                    Termos de Uso
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-primary transition-colors text-lg"
                  >
                    Cookies
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
            <p className="text-base flex items-center gap-2">
              © {new Date().getFullYear()} ParentHub. Feito com{' '}
              <FiHeart className="w-4 h-4 text-primary fill-primary" /> para
              conectar gerações.
            </p>
            <div className="flex gap-6">
              <a
                href="#"
                className="p-3 rounded-full bg-white/5 hover:bg-primary/20 hover:text-primary transition-all duration-300"
              >
                <FiTwitter className="w-6 h-6" />
              </a>
              <a
                href="#"
                className="p-3 rounded-full bg-white/5 hover:bg-primary/20 hover:text-primary transition-all duration-300"
              >
                <FiInstagram className="w-6 h-6" />
              </a>
              <a
                href="#"
                className="p-3 rounded-full bg-white/5 hover:bg-primary/20 hover:text-primary transition-all duration-300"
              >
                <FiLinkedin className="w-6 h-6" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

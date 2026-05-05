import { useAuth } from '@/context/auth/auth.context';
import { Navigate } from 'react-router';
import { Logo } from '@/components/common/logo/logo.component';
import { cn } from '@/utils/cn';
import { useTranslation, Trans } from 'react-i18next';

export default function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const { t } = useTranslation();

  if (isAuthenticated && !isLoading) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex bg-secondary selection:bg-primary selection:text-white">
      {/* Left Side: Visual Content */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-surface-950 items-center justify-center border-r border-white/5">
        {/* Abstract background pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--color-primary)_0%,_transparent_70%)] opacity-10" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

        <div className="relative z-10 p-12 max-w-2xl">
          <div className="mb-8 inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl border border-primary/20 animate-float">
            <Logo width={60} height="auto" className="brightness-110" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-6 leading-tight animate-fade-in">
            <Trans
              i18nKey="login.visual_title"
              components={{ 1: <span className="text-primary" /> }}
            />
          </h1>
          <p className="text-surface-400 text-xl max-w-md animate-fade-in [animation-delay:200ms] leading-relaxed">
            {t('login.visual_subtitle')}
          </p>

          <div className="mt-12 flex gap-4 animate-fade-in [animation-delay:400ms]">
            <div className="h-1 w-12 bg-primary rounded-full" />
            <div className="h-1 w-4 bg-surface-800 rounded-full" />
            <div className="h-1 w-4 bg-surface-800 rounded-full" />
          </div>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-secondary">
        <div className="w-full max-w-[440px] animate-slide-up">
          <div className="mb-12 flex flex-col items-center lg:items-start">
            <Logo width={220} height="auto" className="mb-8" />
            <h2 className="text-3xl font-bold text-white mb-3">
              <Trans
                i18nKey="login.welcome"
                components={{ 1: <span className="text-primary" /> }}
              />
            </h2>
            <p className="text-surface-400 font-medium text-center lg:text-left">
              {t('login.description')}
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl">
            <div className="space-y-6">
              <button
                onClick={login}
                disabled={isLoading}
                className={cn(
                  'btn-primary w-full py-4 px-6 rounded-2xl flex items-center justify-center gap-3 text-lg',
                  isLoading && 'opacity-70 cursor-wait'
                )}
              >
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    <span>{t('login.button_loading')}</span>
                  </>
                ) : (
                  t('login.button')
                )}
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-transparent text-surface-500 font-medium">
                    {t('login.security_badge')}
                  </span>
                </div>
              </div>

              <p className="text-center text-sm text-surface-500">
                {t('login.legal_prefix')}{' '}
                <a
                  href="#"
                  className="text-surface-300 hover:text-primary transition-colors underline underline-offset-4"
                >
                  {t('login.terms')}
                </a>{' '}
                {t('login.legal_and')}{' '}
                <a
                  href="#"
                  className="text-surface-300 hover:text-primary transition-colors underline underline-offset-4"
                >
                  {t('login.privacy')}
                </a>
                .
              </p>
            </div>
          </div>

          <p className="mt-8 text-center text-surface-500 text-sm">
            {t('login.copyright', { year: new Date().getFullYear() })}
          </p>
        </div>
      </div>
    </div>
  );
}

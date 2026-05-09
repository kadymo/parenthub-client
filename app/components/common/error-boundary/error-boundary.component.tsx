import { isRouteErrorResponse, useNavigate } from 'react-router';
import { Logo } from '@/components/common/logo/logo.component';
import { useTranslation } from 'react-i18next';

interface ErrorBoundaryProps {
  error: unknown;
}

export function ErrorBoundaryComponent({ error }: ErrorBoundaryProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  let message = t('error.generic_title');
  let details = t('error.generic_description');
  let status = 'Error';

  if (isRouteErrorResponse(error)) {
    status = error.status.toString();
    message =
      error.status === 404
        ? t('error.not_found_title')
        : t('error.request_error_title');
    details =
      error.status === 404
        ? t('error.not_found_description')
        : error.statusText || details;
  } else if (error instanceof Error) {
    details = error.message;
  }

  return (
    <div className="min-h-screen bg-secondary flex flex-col items-center justify-center p-6 text-center selection:bg-primary selection:text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--color-primary)_0%,_transparent_70%)] opacity-[0.03] pointer-events-none" />

      <div className="relative z-10 w-full max-w-lg animate-fade-in">
        <div className="mb-12 flex justify-center">
          <Logo width={200} height="auto" />
        </div>

        <div className="mb-8 relative inline-block">
          <div className="absolute inset-0 blur-3xl bg-primary/20 rounded-full" />
          <h1 className="relative text-9xl font-black text-white/5 tracking-tighter select-none">
            {status}
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-primary text-5xl font-bold">!</span>
          </div>
        </div>

        <h2 className="text-3xl font-bold text-white mb-4">{message}</h2>

        <p className="text-surface-400 text-lg mb-12 max-w-md mx-auto leading-relaxed">
          {details}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate('/')}
            className="btn-primary py-3 px-8 rounded-xl font-bold text-lg min-w-[200px]"
          >
            {t('error.button_home')}
          </button>

          <button
            onClick={() => window.location.reload()}
            className="btn-secondary py-3 px-8 rounded-xl font-bold text-lg min-w-[200px]"
          >
            {t('error.button_retry')}
          </button>
        </div>

        {import.meta.env.DEV && error instanceof Error && error.stack && (
          <div className="mt-16 text-left">
            <p className="text-surface-500 text-sm mb-2 font-mono uppercase tracking-widest">
              {t('error.stack_trace')}
            </p>
            <div className="bg-surface-950/50 backdrop-blur-sm border border-white/5 rounded-2xl p-6 overflow-auto max-h-[300px] shadow-inner">
              <pre className="text-xs text-surface-400 font-mono leading-relaxed">
                <code>{error.stack}</code>
              </pre>
            </div>
          </div>
        )}
      </div>

      <footer className="mt-20 relative z-10">
        <p className="text-surface-600 text-sm">{t('error.support_message')}</p>
      </footer>
    </div>
  );
}

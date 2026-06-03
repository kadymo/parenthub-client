import { Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';

import type { Route } from './+types/root';
import './app.css';
import './utils/i18n/i18n';

// eslint-disable-next-line react-refresh/only-export-components
export const links: Route.LinksFunction = () => [
  { rel: 'icon', href: '/ParentHub.svg', type: 'image/svg+xml' },
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  {
    rel: 'preconnect',
    href: 'https://fonts.gstatic.com',
    crossOrigin: 'anonymous',
  },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap',
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

import { AuthProvider } from '@/context/auth/auth.context';
import { E2EAuthProvider } from '@/context/auth/e2e-auth.provider';
import { Auth0Provider } from '@auth0/auth0-react';
import { WebSocketProvider } from '@/context/websocket.context';
import { Toaster } from 'react-hot-toast';

const isE2E = import.meta.env.VITE_E2E === 'true';

export default function App() {
  if (isE2E) {
    return (
      <E2EAuthProvider>
        <Outlet />
        <Toaster />
      </E2EAuthProvider>
    );
  }

  return (
    <Auth0Provider
      domain={import.meta.env.VITE_AUTH0_DOMAIN}
      clientId={import.meta.env.VITE_AUTH0_CLIENT_ID}
      authorizationParams={{
        redirect_uri: import.meta.env.VITE_AUTH0_CALLBACK_URL,
        audience: import.meta.env.VITE_AUTH0_AUDIENCE,
      }}
    >
      <AuthProvider>
        <WebSocketProvider>
          <Outlet />
          <Toaster
            toastOptions={{
              style: {
                background: 'rgba(39, 35, 32, 0.95)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#fff',
                padding: '12px 16px',
                borderRadius: '24px',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)',
                maxWidth: '400px',
                width: '100%',
              },
            }}
          />
        </WebSocketProvider>
      </AuthProvider>
    </Auth0Provider>
  );
}

import { ErrorBoundaryComponent } from '@/components/common/error-boundary/error-boundary.component';

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return <ErrorBoundaryComponent error={error} />;
}

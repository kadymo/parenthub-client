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
          <Toaster />
        </WebSocketProvider>
      </AuthProvider>
    </Auth0Provider>
  );
}

import { ErrorBoundaryComponent } from '@/components/common/error-boundary/error-boundary.component';

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return <ErrorBoundaryComponent error={error} />;
}

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { AuthService } from '@/features/auth/services/auth/auth.service';
import { AppError } from '@/services/errors/app-error/app-error.model';

interface User {
  id: string;
  email: string;
  name: string;
  picture: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  logout: () => void;
  error: string | null;
  getAccessTokenSilently: () => Promise<string>; // mantido
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth0 = useAuth0();
  const { getAccessTokenSilently } = auth0; // 🔹 extrai a função
  const [user, setUser] = useState<User | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function syncUser() {
      if (auth0.isAuthenticated && auth0.user) {
        setIsSyncing(true);
        setError(null);
        try {
          const token = await getAccessTokenSilently();
          const dbUser = await AuthService.syncUser(token);
          setUser(dbUser);
        } catch (err) {
          if (AppError.isAppError(err)) {
            setError(err.message);
          } else {
            setError('Ocorreu um erro inesperado ao sincronizar o usuário.');
          }
          console.error('Failed to sync user', err);
        } finally {
          setIsSyncing(false);
        }
      } else {
        setUser(null);
      }
    }
    syncUser();
  }, [auth0.isAuthenticated, auth0.user, getAccessTokenSilently]);

  const value = {
    user,
    isAuthenticated: auth0.isAuthenticated && !!user,
    isLoading: auth0.isLoading || isSyncing,
    login: async () => await auth0.loginWithRedirect(),
    logout: () =>
      auth0.logout({ logoutParams: { returnTo: window.location.origin } }),
    error: error || (auth0.error ? auth0.error.message : null),
    getAccessTokenSilently,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

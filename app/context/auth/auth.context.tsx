import {
  createContext,
  useContext,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useUserSync } from '@/features/auth/hooks/use-user-sync.hook';
import { type User } from '@/features/auth/models/user.model';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  logout: () => void;
  getToken: () => Promise<string>;
  error: string | null;
  getAccessTokenSilently: () => Promise<string>; // mantido
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const {
    isAuthenticated: isAuth0Authenticated,
    isLoading: isAuth0Loading,
    error: auth0Error,
    loginWithRedirect,
    logout: auth0Logout,
    getAccessTokenSilently,
  } = useAuth0();

  const { user, isSyncing, error: syncError } = useUserSync();
  console.log('AUTH PROVIDER');
  console.log(user);
  console.log(user?.role);
  console.log(user?.role === user?.role);

  const login = useCallback(async () => {
    await loginWithRedirect();
  }, [loginWithRedirect]);

  const logout = useCallback(() => {
    auth0Logout({ logoutParams: { returnTo: window.location.origin } });
  }, [auth0Logout]);

  const getToken = useCallback(async () => {
    return await getAccessTokenSilently();
  }, [getAccessTokenSilently]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: isAuth0Authenticated && !!user,
      isLoading:
        isAuth0Loading ||
        isSyncing ||
        (isAuth0Authenticated && !user && !syncError),
      login,
      logout,
      getToken,
      error: syncError || (auth0Error ? auth0Error.message : null),
      getAccessTokenSilently
    }),
    [
      user,
      isAuth0Authenticated,
      isAuth0Loading,
      auth0Error,
      isSyncing,
      syncError,
      login,
      logout,
      getToken,
      getAccessTokenSilently
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

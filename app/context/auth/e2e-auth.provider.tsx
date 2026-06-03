import { useMemo, type ReactNode } from 'react';
import { AuthContext } from '@/context/auth/auth.context';
import { UserRole } from '@/types/user-role.enum';

/**
 * Provides a fixed seller session for Cypress E2E runs (VITE_E2E=true).
 * Avoids real Auth0 while keeping the same AuthContext contract as production.
 */
export function E2EAuthProvider({ children }: { children: ReactNode }) {
  const value = useMemo(
    () => ({
      user: {
        id: 'e2e-seller-id',
        name: 'Test Seller',
        email: 'seller@test.com',
        picture: '',
        role: [UserRole.SELLER],
      },
      isAuthenticated: true,
      isLoading: false,
      login: async () => {},
      logout: () => {},
      getToken: async () => 'e2e-test-token',
      getAccessTokenSilently: async () => 'e2e-test-token',
      error: null,
    }),
    []
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

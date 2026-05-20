import { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { AuthService } from '../services/auth/auth.service';
import { AppError } from '@/services/errors/app-error/app-error.model';
import { type User } from '../models/user.model';

export function useUserSync() {
  const {
    isAuthenticated,
    user: auth0User,
    getAccessTokenSilently,
  } = useAuth0();
  const [user, setUser] = useState<User | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function syncUser() {
      if (isAuthenticated && auth0User) {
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
  }, [isAuthenticated, auth0User, getAccessTokenSilently]);

  return { user, isSyncing, error };
}

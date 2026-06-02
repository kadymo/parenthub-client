import { expect, it, describe, beforeEach, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { AuthContext, useAuth } from '@context/auth/auth.context';
import { UserRole } from '@/types/user-role.enum';

type AuthContextValue = NonNullable<React.ContextType<typeof AuthContext>>;

function createAuthContextValue(
  overrides: Partial<AuthContextValue> = {}
): AuthContextValue {
  return {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    login: jest.fn(async () => {}),
    logout: jest.fn(),
    getToken: jest.fn(async () => ''),
    error: null,
    getAccessTokenSilently: jest.fn(async () => 'fake-token'),
    ...overrides,
  };
}

function Consumer() {
  const { isAuthenticated, isLoading, user, error, login, logout } = useAuth();

  return (
    <div>
      <span data-testid="loading">{String(isLoading)}</span>
      <span data-testid="authenticated">{String(isAuthenticated)}</span>
      <span data-testid="user-name">{user?.name ?? 'none'}</span>
      <span data-testid="error">{error ?? 'none'}</span>
      <button type="button" onClick={login}>
        Login
      </button>
      <button type="button" onClick={logout}>
        Logout
      </button>
    </div>
  );
}

describe('AuthContext hook contract', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should throw when useAuth is used outside provider', () => {
    const originalError = console.error;
    console.error = jest.fn();

    expect(() => render(<Consumer />)).toThrow(
      'useAuth must be used within an AuthProvider'
    );

    console.error = originalError;
  });

  it('should expose the provided auth state', () => {
    const mockValue = createAuthContextValue({
      isAuthenticated: true,
      isLoading: true,
      user: {
        id: '1',
        name: 'John',
        email: 'john@mail.com',
        picture: 'avatar.png',
        role: [UserRole.BUYER],
      },
      error: 'sync failed',
    });

    render(
      <AuthContext.Provider value={mockValue}>
        <Consumer />
      </AuthContext.Provider>
    );

    expect(screen.getByTestId('authenticated').textContent).toBe('true');
    expect(screen.getByTestId('loading').textContent).toBe('true');
    expect(screen.getByTestId('user-name').textContent).toBe('John');
    expect(screen.getByTestId('error').textContent).toBe('sync failed');
  });

  it('should call login and logout actions from context value', async () => {
    const user = userEvent.setup();
    const loginMock = jest.fn(async () => {});
    const logoutMock = jest.fn();

    const mockValue = createAuthContextValue({
      login: loginMock,
      logout: logoutMock,
    });

    render(
      <AuthContext.Provider value={mockValue}>
        <Consumer />
      </AuthContext.Provider>
    );

    await user.click(screen.getByRole('button', { name: 'Login' }));
    await user.click(screen.getByRole('button', { name: 'Logout' }));

    expect(loginMock).toHaveBeenCalledTimes(1);
    expect(logoutMock).toHaveBeenCalledTimes(1);
  });
});

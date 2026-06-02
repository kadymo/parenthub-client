import { expect, it, describe, beforeEach, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AuthContext } from '@/context/auth/auth.context';
import { UserRole } from '@/types/user-role.enum';
import { ProtectedRoute } from '@components/common/protected-route/protected-route.component';

type AuthContextValue = NonNullable<React.ContextType<typeof AuthContext>>;

function createAuthContextValue(
  overrides: Partial<AuthContextValue> = {}
): AuthContextValue {
  return {
    isAuthenticated: false,
    isLoading: false,
    user: null,
    login: jest.fn(async () => {}),
    logout: jest.fn(),
    getToken: jest.fn(async () => 'fake-token'),
    error: null,
    ...overrides,
  } as unknown as AuthContextValue;
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render children when authenticated', () => {
    const mockValue = createAuthContextValue({
      isAuthenticated: true,
      user: {
        id: '1',
        name: 'Test',
        email: 'test@mail.com',
        picture: 'avatar.png',
        role: [UserRole.BUYER],
      },
    });

    render(
      <MemoryRouter>
        <AuthContext.Provider value={mockValue}>
          <ProtectedRoute>
            <div>Protected Content</div>
          </ProtectedRoute>
        </AuthContext.Provider>
      </MemoryRouter>
    );

    expect(screen.getByText('Protected Content')).toBeDefined();
  });

  it('should redirect to login when unauthenticated', () => {
    const mockValue = createAuthContextValue({
      isAuthenticated: false,
      isLoading: false,
    });

    render(
      <MemoryRouter initialEntries={['/private']}>
        <AuthContext.Provider value={mockValue}>
          <Routes>
            <Route
              path="/private"
              element={
                <ProtectedRoute>
                  <div>Protected Content</div>
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Page')).toBeDefined();
    expect(screen.queryByText('Protected Content')).toBeNull();
  });

  it('should render loading state while auth is loading', () => {
    const mockValue = createAuthContextValue({
      isAuthenticated: false,
      isLoading: true,
    });

    const { container } = render(
      <MemoryRouter>
        <AuthContext.Provider value={mockValue}>
          <ProtectedRoute>
            <div>Protected Content</div>
          </ProtectedRoute>
        </AuthContext.Provider>
      </MemoryRouter>
    );

    expect(container.querySelector('svg.animate-spin')).not.toBeNull();
    expect(screen.queryByText('Protected Content')).toBeNull();
  });
});

import { expect, it, describe, beforeEach, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { MemoryRouter } from 'react-router';
import { AuthContext } from '@/context/auth/auth.context';
import { UserRole } from '@/types/user-role.enum';
import { ProfileView } from '@pages/profile/view/profile.view';

type AuthContextValue = NonNullable<React.ContextType<typeof AuthContext>>;

function createAuthContextValue(
  overrides: Partial<AuthContextValue> = {}
): AuthContextValue {
  return {
    isAuthenticated: true,
    isLoading: false,
    user: {
      id: '1',
      name: 'João Silva',
      email: 'joao@example.com',
      picture: 'pic.png',
      role: UserRole.BUYER,
    },
    login: jest.fn(async () => {
    }),
    logout: jest.fn(),
    getToken: jest.fn(async () => 'fake-token'),
    error: null,
    ...overrides,
  } as unknown as AuthContextValue;
}

describe('ProfileView', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render the profile information', () => {
    const mockValue = createAuthContextValue();

    render(
      <MemoryRouter>
        <AuthContext.Provider value={mockValue}>
          <ProfileView />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    expect(screen.getByText('João Silva')).toBeDefined();
    expect(screen.getByText('joao@example.com')).toBeDefined();
    expect(screen.getByText('Comprador')).toBeDefined();
  });

  it('should call logout when clicking the logout button', async () => {
    const user = userEvent.setup();
    const logoutMock = jest.fn();
    const mockValue = createAuthContextValue({ logout: logoutMock });

    render(
      <MemoryRouter>
        <AuthContext.Provider value={mockValue}>
          <ProfileView />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /Sair da conta/i }));

    expect(logoutMock).toHaveBeenCalledTimes(1);
  });

  it('should render fallback values when user is null', () => {
    const mockValue = createAuthContextValue({ user: null });

    render(
      <MemoryRouter>
        <AuthContext.Provider value={mockValue}>
          <ProfileView />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    expect(screen.getByText('Usuário')).toBeDefined();
    expect(screen.getAllByText('—')).toHaveLength(2);
  });
});

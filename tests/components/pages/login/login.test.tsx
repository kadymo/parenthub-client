import { expect, it, describe, beforeEach, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AuthContext } from '@/context/auth/auth.context';
import { UserRole } from '@/types/user-role.enum';
import LoginPage from '@pages/login/index';
import { I18nextProvider } from 'react-i18next';
import i18n from '@utils/i18n/i18n';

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

describe('LoginPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    i18n.changeLanguage('pt');
  });

  it('should render the login card correctly', () => {
    const mockValue = createAuthContextValue();

    render(
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <AuthContext.Provider value={mockValue}>
            <LoginPage />
          </AuthContext.Provider>
        </I18nextProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Bem-vindo ao Parent/i)).toBeDefined();
    expect(
      screen
        .getByRole('button', { name: 'Entrar / Registrar' })
        .hasAttribute('disabled')
    ).toBe(false);
  });

  it('should call login when clicking the login button', async () => {
    const user = userEvent.setup();
    const loginMock = jest.fn(async () => {});
    const mockValue = createAuthContextValue({ login: loginMock });

    render(
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <AuthContext.Provider value={mockValue}>
            <LoginPage />
          </AuthContext.Provider>
        </I18nextProvider>
      </MemoryRouter>
    );

    await user.click(
      screen.getByRole('button', { name: 'Entrar / Registrar' })
    );

    expect(loginMock).toHaveBeenCalledTimes(1);
  });

  it('should disable button and show loading text when isLoading is true', () => {
    const mockValue = createAuthContextValue({ isLoading: true });

    render(
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <AuthContext.Provider value={mockValue}>
            <LoginPage />
          </AuthContext.Provider>
        </I18nextProvider>
      </MemoryRouter>
    );

    expect(
      screen
        .getByRole('button', { name: /Conectando/i })

        .hasAttribute('disabled')
    ).toBe(true);
  });

  it('should redirect to home when user is authenticated', () => {
    const mockValue = createAuthContextValue({
      isAuthenticated: true,
      user: {
        id: '1',
        name: 'User',
        email: 'user@mail.com',
        picture: 'avatar.png',
        role: [UserRole.BUYER],
      },
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <I18nextProvider i18n={i18n}>
          <AuthContext.Provider value={mockValue}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/marketplace"
                element={<div>Marketplace Page</div>}
              />
            </Routes>
          </AuthContext.Provider>
        </I18nextProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Marketplace Page')).toBeDefined();
  });
});

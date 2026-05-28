import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AuthContext } from '@/context/auth/auth.context';
import { api } from '@/services/api/api.service';
import { AppError } from '@/services/errors/app-error/app-error.model';
import BecomeSellerDashboardPage from '@/pages/dashboard/pages/become-seller.page';
import { UserRole } from '@/types/user-role.enum';

jest.mock('@/services/api/api.service', () => ({
  api: {
    post: null,
  },
}));

type AuthContextValue = NonNullable<React.ContextType<typeof AuthContext>>;

function createAuthContextValue(
  overrides: Partial<AuthContextValue> = {}
): AuthContextValue {
  return {
    isAuthenticated: false,
    isLoading: false,
    user: null,
    login: jest.fn<() => Promise<void>>(),
    logout: jest.fn(),
    error: null,
    getAccessTokenSilently: jest
      .fn<() => Promise<string>>()
      .mockResolvedValue('mocked-token'),
    ...overrides,
  } as unknown as AuthContextValue;
}

describe('BecomeSellerDashboardPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();

    api.post = jest.fn() as unknown as typeof api.post;
  });

  const renderPage = (authOverrides = {}) => {
    const authValue = createAuthContextValue(authOverrides);
    return render(
      <MemoryRouter initialEntries={['/dashboard/become-seller']}>
        <AuthContext.Provider value={authValue}>
          <Routes>
            <Route
              path="/dashboard/become-seller"
              element={<BecomeSellerDashboardPage />}
            />
            <Route path="/dashboard" element={<div>Dashboard Home</div>} />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    );
  };

  it('renders form elements correctly', () => {
    renderPage({
      user: {
        id: '1',
        name: 'User',
        email: 'user@mail.com',
        picture: '',
        role: UserRole.BUYER,
      },
    });

    expect(
      screen.getByRole('heading', { name: 'Tornar-se Vendedor' })
    ).toBeDefined();
    expect(screen.getByLabelText('Nome da loja *')).toBeDefined();
    expect(screen.getByLabelText('Descrição')).toBeDefined();
    expect(screen.getByLabelText('Telefone de contato')).toBeDefined();
    expect(
      screen.getByRole('button', { name: 'Enviar solicitação' })
    ).toBeDefined();
  });

  it('redirects to /dashboard when user is already a seller', async () => {
    renderPage({
      user: {
        id: '1',
        name: 'User',
        email: 'user@mail.com',
        picture: '',
        role: UserRole.SELLER,
      },
    });

    await waitFor(() => {
      expect(screen.getByText('Dashboard Home')).toBeDefined();
    });
  });

  it('submits the form and shows success screen', async () => {
    const user = userEvent.setup();
    const accessTokenMock = jest
      .fn<() => Promise<string>>()
      .mockResolvedValue('access-token-123');

    (api.post as jest.Mock).mockResolvedValue({ data: {} } as never);

    renderPage({
      getAccessTokenSilently: accessTokenMock,
      user: {
        id: '1',
        name: 'User',
        email: 'user@mail.com',
        picture: '',
        role: UserRole.BUYER,
      },
    });

    await user.type(screen.getByLabelText('Nome da loja *'), 'Minha Loja');
    await user.type(screen.getByLabelText('Descrição'), 'Descrição da loja');
    await user.type(
      screen.getByLabelText('Telefone de contato'),
      '11999999999'
    );

    await user.click(
      screen.getByRole('button', { name: 'Enviar solicitação' })
    );

    expect(accessTokenMock).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith(
      '/seller-applications',
      {
        storeName: 'Minha Loja',
        description: 'Descrição da loja',
        phoneNumber: '11999999999',
      },
      { headers: { Authorization: 'Bearer access-token-123' } }
    );

    expect(await screen.findByText('Solicitação enviada!')).toBeDefined();

    // Clicking navigation back button works
    await user.click(screen.getByRole('button', { name: 'Voltar ao painel' }));
    await waitFor(() => {
      expect(screen.getByText('Dashboard Home')).toBeDefined();
    });
  });

  it('shows error message from AppError', async () => {
    const user = userEvent.setup();
    const mockValue = {
      user: {
        id: '1',
        name: 'User',
        email: 'user@mail.com',
        picture: '',
        role: UserRole.BUYER,
      },
    };

    const appError = new AppError('Mensagem de erro customizada');
    (api.post as jest.Mock).mockRejectedValueOnce(appError as never);

    renderPage(mockValue);

    await user.type(screen.getByLabelText('Nome da loja *'), 'Loja');
    await user.click(
      screen.getByRole('button', { name: 'Enviar solicitação' })
    );

    expect(
      await screen.findByText('Mensagem de erro customizada')
    ).toBeDefined();
  });

  it('shows generic error message', async () => {
    const user = userEvent.setup();
    const mockValue = {
      user: {
        id: '1',
        name: 'User',
        email: 'user@mail.com',
        picture: '',
        role: UserRole.BUYER,
      },
    };

    (api.post as jest.Mock).mockRejectedValueOnce(
      new Error('Erro genérico') as never
    );

    renderPage(mockValue);

    await user.type(screen.getByLabelText('Nome da loja *'), 'Loja');
    await user.click(
      screen.getByRole('button', { name: 'Enviar solicitação' })
    );

    expect(await screen.findByText('Erro genérico')).toBeDefined();
  });

  it('falls back to default error message', async () => {
    const user = userEvent.setup();
    const mockValue = {
      user: {
        id: '1',
        name: 'User',
        email: 'user@mail.com',
        picture: '',
        role: UserRole.BUYER,
      },
    };

    (api.post as jest.Mock).mockRejectedValueOnce('some string' as never);

    renderPage(mockValue);

    await user.type(screen.getByLabelText('Nome da loja *'), 'Loja');
    await user.click(
      screen.getByRole('button', { name: 'Enviar solicitação' })
    );

    expect(
      await screen.findByText('Erro ao enviar solicitação.')
    ).toBeDefined();
  });

  it('shows loading indicator and disables button', async () => {
    const user = userEvent.setup();
    const mockValue = {
      user: {
        id: '1',
        name: 'User',
        email: 'user@mail.com',
        picture: '',
        role: UserRole.BUYER,
      },
    };

    (api.post as jest.Mock).mockReturnValue(new Promise(() => {}));

    renderPage(mockValue);

    await user.type(screen.getByLabelText('Nome da loja *'), 'Loja');
    await user.click(
      screen.getByRole('button', { name: 'Enviar solicitação' })
    );

    const button = screen.getByRole('button', { name: 'Enviando...' });
    expect(button).toBeDefined();
    expect(button.hasAttribute('disabled')).toBe(true);
  });

  it('clears error message on new submission', async () => {
    const user = userEvent.setup();
    const mockValue = {
      user: {
        id: '1',
        name: 'User',
        email: 'user@mail.com',
        picture: '',
        role: UserRole.BUYER,
      },
    };

    (api.post as jest.Mock)
      .mockRejectedValueOnce(new AppError('Primeiro erro') as never)
      .mockResolvedValueOnce({ data: {} } as never);

    renderPage(mockValue);

    await user.type(screen.getByLabelText('Nome da loja *'), 'Loja');
    await user.click(
      screen.getByRole('button', { name: 'Enviar solicitação' })
    );
    expect(await screen.findByText('Primeiro erro')).toBeDefined();

    await user.click(
      screen.getByRole('button', { name: 'Enviar solicitação' })
    );
    expect(screen.queryByText('Primeiro erro')).toBeNull();
    expect(await screen.findByText('Solicitação enviada!')).toBeDefined();
  });
});

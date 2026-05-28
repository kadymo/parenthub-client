import { expect, it, describe, beforeEach, jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AuthContext } from '@/context/auth/auth.context';
import OffersPage from '@pages/dashboard/pages/offers.page';
import { I18nextProvider } from 'react-i18next';
import i18n from '@utils/i18n/i18n';
import { UserRole } from '@/types/user-role.enum';
import { offersService } from '@/features/offers/services/offers.service';
import '@testing-library/jest-dom';

jest.mock('@auth0/auth0-react', () => ({
  useAuth0: () => ({
    getAccessTokenSilently: jest.fn(async () => 'fake-token'),
  }),
}));

type AuthContextValue = NonNullable<React.ContextType<typeof AuthContext>>;

function createAuthContextValue(
  overrides: Partial<AuthContextValue> = {}
): AuthContextValue {
  return {
    isAuthenticated: true,
    isLoading: false,
    user: {
      id: '1',
      name: 'Test Seller',
      email: 'seller@test.com',
      picture: 'pic',
      role: UserRole.SELLER,
    },
    login: jest.fn(async () => {}),
    logout: jest.fn(),
    getToken: jest.fn(async () => 'fake-token'),
    error: null,
    ...overrides,
    getAccessTokenSilently: () => Promise.resolve("token")
  };
}

describe('OffersPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    offersService.reset();
  });

  const renderPage = (authOverrides = {}) => {
    const authValue = createAuthContextValue(authOverrides);
    return render(
      <MemoryRouter initialEntries={['/dashboard/offers']}>
        <I18nextProvider i18n={i18n}>
          <AuthContext.Provider value={authValue}>
            <Routes>
              <Route
                path="/dashboard/offers"
                element={<OffersPage />}
              />
            </Routes>
          </AuthContext.Provider>
        </I18nextProvider>
      </MemoryRouter>
    );
  };

  it('should render the offers page with mock data', async () => {
    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /PROPOSTAS/i })).toBeDefined();
      expect(screen.getByText(/Alice Johnson/i)).toBeDefined();
      expect(screen.getByText(/Bob Smith/i)).toBeDefined();
    });
  });

  it('should filter offers by status', async () => {
    const user = userEvent.setup();
    renderPage();

    await waitFor(() => screen.getByText(/Alice Johnson/i));

    const pendingBtn = screen.getByRole('button', { name: /Pendentes/i });
    await user.click(pendingBtn);

    await waitFor(() => {
      expect(screen.queryByText(/Charlie Brown/i)).toBeNull(); // Charlie is ACCEPTED
      expect(screen.getByText(/Alice Johnson/i)).toBeDefined(); // Alice is PENDING
    });
  });

  it('should accept an offer', async () => {
    const user = userEvent.setup();
    renderPage();

    await waitFor(() => screen.getAllByText(/Aceitar/i));
    
    const acceptBtns = screen.getAllByText(/Aceitar/i);
    await user.click(acceptBtns[0]); // Accept Alice's offer

    await waitFor(() => {
      // Alice's offer should now be ACCEPTED
      const statuses = screen.getAllByText(/ACCEPTED/i);
      expect(statuses.length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });

  it('should reject an offer with a reason', async () => {
    const user = userEvent.setup();
    renderPage();

    await waitFor(() => screen.getAllByText(/Recusar/i));
    
    const rejectBtns = screen.getAllByText(/Recusar/i);
    await user.click(rejectBtns[0]); // Start rejecting Alice's offer

    const textarea = screen.getByPlaceholderText(/Explique por que não pode aceitar/i);
    await user.type(textarea, 'Too busy');

    const confirmBtn = screen.getByText(/Confirmar Recusa/i);
    await user.click(confirmBtn);

    await waitFor(() => {
      expect(screen.getByText((content) => content.includes('Motivo: Too busy'))).toBeDefined();
    }, { timeout: 3000 });
  });
});

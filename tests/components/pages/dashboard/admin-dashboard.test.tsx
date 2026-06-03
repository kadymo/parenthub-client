import { expect, it, describe, beforeEach, jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AuthContext } from '@/context/auth/auth.context';
import AdminDashboardPage from '@pages/dashboard/pages/admin/admin-dashboard.page';
import { I18nextProvider } from 'react-i18next';
import i18n from '@utils/i18n/i18n';
import adminService from '@/services/admin/admin.service';
import listingService from '@/services/listing/listing.service';
import { UserRole } from '@/types/user-role.enum';
import '@testing-library/jest-dom';

interface AdminMetrics {
  totalUsers: number;
  totalBuyers: number;
  totalSellers: number;
  pendingSellerRequests: number;
}

jest.mock('@auth0/auth0-react', () => ({
  useAuth0: () => ({
    getAccessTokenSilently: jest.fn(async () => 'fake-token'),
  }),
}));

const mockGetMetrics = jest.spyOn(
  adminService,
  'getMetrics'
) as unknown as jest.Mock<() => Promise<AdminMetrics>>;

const mockGetCategories = jest.spyOn(
  listingService,
  'getCategories'
);

type AuthContextValue = NonNullable<React.ContextType<typeof AuthContext>>;

function createAuthContextValue(
  overrides: Partial<AuthContextValue> = {}
): AuthContextValue {
  return {
    isAuthenticated: true,
    isLoading: false,
    user: {
      id: '1',
      name: 'Admin User',
      email: 'admin@test.com',
      picture: 'pic',
      role: [UserRole.ADMIN],
    },
    login: jest.fn(async () => {}),
    logout: jest.fn(),
    getToken: jest.fn(async () => 'fake-token'),
    error: null,
    ...overrides,
    getAccessTokenSilently: () => Promise.resolve("Tomo chan")

  };
}

describe('AdminDashboardPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    i18n.changeLanguage('pt');
    mockGetMetrics.mockResolvedValue({
      totalUsers: 100,
      totalBuyers: 60,
      totalSellers: 40,
      pendingSellerRequests: 5,
    });
    mockGetCategories.mockResolvedValue([
      { id: 'cat-1', name: 'Cat 1', description: 'Desc 1' },
      { id: 'cat-2', name: 'Cat 2', description: 'Desc 2' },
    ]);
  });

  const renderPage = (authOverrides = {}) => {
    const authValue = createAuthContextValue(authOverrides);
    return render(
      <MemoryRouter initialEntries={['/dashboard/admin']}>
        <I18nextProvider i18n={i18n}>
          <AuthContext.Provider value={authValue}>
            <Routes>
              <Route path="/dashboard/admin" element={<AdminDashboardPage />} />
              <Route path="/dashboard" element={<div>General Dashboard</div>} />
            </Routes>
          </AuthContext.Provider>
        </I18nextProvider>
      </MemoryRouter>
    );
  };

  it('should show all metric cards with correct values', async () => {
    renderPage();

    await waitFor(() => {
      expect(screen.getByText('Total de Usuários')).toBeDefined();
      expect(screen.getByText('100')).toBeDefined();
      expect(screen.getByText('Total de Compradores')).toBeDefined();
      expect(screen.getByText('60')).toBeDefined();
      expect(screen.getByText('Total de Mentores')).toBeDefined();
      expect(screen.getByText('40')).toBeDefined();
      expect(
        screen.getByText('Solicitações de Mentores Pendentes')
      ).toBeDefined();
      expect(screen.getByText('5')).toBeDefined();
      expect(screen.getByText('Categorias')).toBeDefined();
      expect(screen.getByText('2')).toBeDefined();
    });
  });

  it('should have a link to seller requests in the pending requests card', async () => {
    renderPage();

    await waitFor(() => {
      const links = screen.getAllByRole('link');
      const hrefs = links.map(link => link.getAttribute('href'));
      expect(hrefs).toContain('/dashboard/admin/seller-requests');
    });
  });

  it('should redirect non-admins to general dashboard', async () => {
    renderPage({ user: { id: '2', name: 'Buyer', role: UserRole.BUYER } });

    await waitFor(() => {
      expect(screen.getByText('General Dashboard')).toBeDefined();
    });
  });

  it('should show error message when metrics fetch fails', async () => {
    mockGetMetrics.mockRejectedValue(new Error('Fetch failed'));
    renderPage();

    await waitFor(() => {
      expect(
        screen.getByText(/Ocorreu um erro inesperado em nosso sistema/i)
      ).toBeDefined();
    });
  });
});

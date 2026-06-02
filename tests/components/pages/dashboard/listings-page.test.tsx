import { expect, it, describe, beforeEach, jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AuthContext } from '@/context/auth/auth.context';
import SellerListingsPage from '@pages/dashboard/pages/listings.page';
import { I18nextProvider } from 'react-i18next';
import i18n from '@utils/i18n/i18n';
import listingService from '@/services/listing/listing.service';
import type { ListingResponse } from '@/services/listing/listing.service';
import { UserRole } from '@/types/user-role.enum';
import '@testing-library/jest-dom';

jest.mock('@auth0/auth0-react', () => ({
  useAuth0: () => ({
    getAccessTokenSilently: jest.fn(async () => 'fake-token'),
  }),
}));

const mockGetSellerListings = jest.spyOn(
  listingService,
  'getSellerListings'
) as unknown as jest.Mock<() => Promise<ListingResponse[]>>;

type AuthContextValue = NonNullable<React.ContextType<typeof AuthContext>>;

function createAuthContextValue(
  overrides: Partial<AuthContextValue> = {}
): AuthContextValue {
  return {
    isAuthenticated: true,
    isLoading: false,
    user: {
      id: '1',
      name: 'Test User',
      email: 'test@test.com',
      picture: 'pic',
      role: [UserRole.SELLER],
    },
    login: jest.fn(async () => { }),
    logout: jest.fn(),
    getToken: jest.fn(async () => 'fake-token'),
    error: null,
    ...overrides,
    getAccessTokenSilently: () => Promise.resolve("Tomo chan")

  };
}

describe('SellerListingsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    i18n.changeLanguage('pt');
    mockGetSellerListings.mockResolvedValue([]);
  });

  const renderPage = (authOverrides = {}) => {
    const authValue = createAuthContextValue(authOverrides);
    return render(
      <MemoryRouter initialEntries={['/dashboard/listings']}>
        <I18nextProvider i18n={i18n}>
          <AuthContext.Provider value={authValue}>
            <Routes>
              <Route
                path="/dashboard/listings"
                element={<SellerListingsPage />}
              />
              <Route
                path="/dashboard/create-listing"
                element={<div>Create Listing Page</div>}
              />
              <Route path="/dashboard" element={<div>General Dashboard</div>} />
            </Routes>
          </AuthContext.Provider>
        </I18nextProvider>
      </MemoryRouter>
    );
  };

  it('should show Create Listing button for sellers', async () => {
    renderPage();

    await waitFor(() => {
      expect(screen.getByText(/Criar anúncio/i)).toBeDefined();
    });
  });

  it('should redirect non-sellers to general dashboard', async () => {
    renderPage({ user: { id: '2', name: 'Buyer', role: [UserRole.BUYER] } });

    await waitFor(() => {
      expect(screen.getByText('General Dashboard')).toBeDefined();
    });
  });

  it('should not redirect admin to general dashboard', async () => {
    renderPage({ user: { id: '3', name: 'Admin', role: [UserRole.ADMIN, UserRole.SELLER, UserRole.BUYER] } });

    await waitFor(() => {
      expect(screen.queryByText('General Dashboard')).toBeNull();
      expect(screen.getByText(/Criar anúncio/i)).toBeDefined();
    });
  });

  it('should navigate to create listing page on button click', async () => {
    const user = userEvent.setup();
    renderPage();

    const createBtn = await screen.findByText(/Criar anúncio/i);
    await user.click(createBtn);

    expect(screen.getByText('Create Listing Page')).toBeDefined();
  });
});

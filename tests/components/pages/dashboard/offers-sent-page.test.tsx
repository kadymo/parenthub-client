import { expect, it, describe, beforeEach, jest, afterEach } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AuthContext } from '@/context/auth/auth.context';
import OffersSentPage from '@/pages/dashboard/pages/offers-sent.page';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/utils/i18n/i18n';
import { UserRole } from '@/types/user-role.enum';
import { offersService } from '@/features/offers/services/offers.service';
import type { Offer } from '@/features/offers/types/offers.types';
import '@testing-library/jest-dom';

jest.mock('@auth0/auth0-react', () => ({
  useAuth0: () => ({
    getAccessTokenSilently: jest.fn(async () => 'fake-token'),
  }),
}));

const MOCK_OFFERS: Offer[] = [
  {
    id: '1',
    listingId: 'l1',
    listingTitle: 'Listing 1',
    listingPricingModel: 'FIXED',
    buyerId: 'b1',
    buyerName: 'Alice Johnson',
    offeredPrice: 100,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    listingId: 'l1',
    listingTitle: 'Listing 1',
    listingPricingModel: 'FIXED',
    buyerId: 'b2',
    buyerName: 'Bob Smith',
    offeredPrice: 90,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    listingId: 'l2',
    listingTitle: 'Listing 2',
    listingPricingModel: 'HOURLY',
    buyerId: 'b3',
    buyerName: 'Charlie Brown',
    offeredPrice: 50,
    status: 'ACCEPTED',
    createdAt: new Date().toISOString(),
  },
];

type AuthContextValue = NonNullable<React.ContextType<typeof AuthContext>>;

function createAuthContextValue(
  overrides: Partial<AuthContextValue> = {}
): AuthContextValue {
  return {
    isAuthenticated: true,
    isLoading: false,
    user: {
      id: '1',
      name: 'Test Buyer',
      email: 'buyer@test.com',
      picture: 'pic',
      role: [UserRole.BUYER],
    },
    login: jest.fn(async () => {}),
    logout: jest.fn(),
    getToken: jest.fn(async () => 'fake-token'),
    error: null,
    ...overrides,
    getAccessTokenSilently: () => Promise.resolve('token'),
  };
}

describe('OffersSentPage', () => {
  let getSentOffersSpy: jest.MockedFunction<
    typeof offersService.getSentOffers
  >;
  let cancelOfferSpy: jest.MockedFunction<typeof offersService.cancelOffer>;

  beforeEach(() => {
    jest.clearAllMocks();
    getSentOffersSpy = jest.spyOn(
      offersService,
      'getSentOffers'
    ) as unknown as jest.MockedFunction<typeof offersService.getSentOffers>;
    getSentOffersSpy.mockResolvedValue(MOCK_OFFERS);
    cancelOfferSpy = jest.spyOn(
      offersService,
      'cancelOffer'
    ) as unknown as jest.MockedFunction<typeof offersService.cancelOffer>;
    cancelOfferSpy.mockResolvedValue(undefined);
  });

  afterEach(() => {
    getSentOffersSpy.mockRestore();
    cancelOfferSpy.mockRestore();
  });

  const renderPage = (authOverrides = {}) => {
    const authValue = createAuthContextValue(authOverrides);
    return render(
      <MemoryRouter initialEntries={['/dashboard/offers-sent']}>
        <I18nextProvider i18n={i18n}>
          <AuthContext.Provider value={authValue}>
            <Routes>
              <Route path="/dashboard/offers-sent" element={<OffersSentPage />} />
            </Routes>
          </AuthContext.Provider>
        </I18nextProvider>
      </MemoryRouter>
    );
  };

  it('should render the offers sent page with mock data', async () => {
    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /PROPOSTAS/i })).toBeDefined();
      expect(screen.getAllByText(/Listing 1/i).length).toBeGreaterThan(0);
      expect(screen.getByText(/Listing 2/i)).toBeDefined();
    });
  });

  it('should filter offers by status locally', async () => {
    const user = userEvent.setup();
    renderPage();

    await waitFor(() => screen.getByText(/Listing 2/i));

    const pendingBtn = screen.getByRole('button', { name: /Pendentes/i });
    await user.click(pendingBtn);

    await waitFor(() => {
      expect(screen.queryByText(/Listing 2/i)).toBeNull(); // Listing 2 is ACCEPTED
      expect(screen.getAllByText(/Listing 1/i).length).toBeGreaterThan(0); // Listing 1 is PENDING
    });
  });

  it('should cancel a pending offer', async () => {
    const user = userEvent.setup();

    getSentOffersSpy
      .mockResolvedValueOnce(MOCK_OFFERS)
      .mockResolvedValueOnce(
        MOCK_OFFERS.map((o) =>
          o.id === '1' ? { ...o, status: 'CANCELLED' } : o
        )
      );

    renderPage();

    await waitFor(() => screen.getAllByText(/Cancelar Proposta/i));

    const cancelBtns = screen.getAllByText(/Cancelar Proposta/i);
    await user.click(cancelBtns[0]); // Cancel Alice's offer

    await waitFor(
      () => {
        expect(cancelOfferSpy).toHaveBeenCalledWith('fake-token', '1');
      },
      { timeout: 3000 }
    );
  });
});

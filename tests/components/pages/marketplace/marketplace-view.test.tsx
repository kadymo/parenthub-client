import { expect, it, describe, beforeEach, jest } from '@jest/globals';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { MemoryRouter } from 'react-router';
import { AuthContext } from '@/context/auth/auth.context';
import { MarketplaceView } from '@pages/marketplace/view/marketplace.view';
import { I18nextProvider } from 'react-i18next';
import i18n from '@utils/i18n/i18n';
import listingService from '@/services/listing/listing.service';
import '@testing-library/jest-dom';

// Mock listingService
const mockSearchListings = jest.spyOn(listingService, 'searchListings');
const mockGetCategories = jest.spyOn(listingService, 'getCategories');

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
    getAccessTokenSilently: () => Promise.resolve("Tomo chan")
  };
}

describe('MarketplaceView', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    i18n.changeLanguage('pt');
    mockGetCategories.mockResolvedValue([
      { id: 'cat-1', name: 'Technology', description: 'Tech stuff' },
    ]);
    mockSearchListings.mockResolvedValue({
      content: [],
      totalPages: 0,
      totalElements: 0,
      number: 0,
      size: 12,
    });
  });

  const renderPage = (authOverrides = {}) => {
    const authValue = createAuthContextValue(authOverrides);
    return render(
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <AuthContext.Provider value={authValue}>
            <MarketplaceView />
          </AuthContext.Provider>
        </I18nextProvider>
      </MemoryRouter>
    );
  };

  it('should render search bar and filters', async () => {
    renderPage();

    await waitFor(() => {
      expect(
        screen.getByPlaceholderText(
          /O que você quer aprender ou resolver hoje/i
        )
      ).toBeDefined();
      expect(screen.getByText(/Todas categorias/i)).toBeDefined();
    });
  });

  it('should trigger search API call with debounce when typing', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    renderPage();

    const searchInput = await screen.findByPlaceholderText(
      /O que você quer aprender ou resolver hoje/i
    );

    act(() => {
      jest.advanceTimersByTime(400);
    });
    await waitFor(() => expect(mockSearchListings).toHaveBeenCalledTimes(1));

    await user.type(searchInput, 'Developer');

    act(() => {
      jest.advanceTimersByTime(400);
    });

    await waitFor(() => expect(mockSearchListings).toHaveBeenCalledTimes(2));

    expect(mockSearchListings).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: 'Developer' }),
      undefined
    );
    jest.useRealTimers();
  });

  it('should show "Nenhum serviço encontrado" when results are empty', async () => {
    mockSearchListings.mockResolvedValue({
      content: [],
      totalPages: 0,
      totalElements: 0,
      number: 0,
      size: 12,
    });

    renderPage();

    expect(await screen.findByText(/Nenhum serviço encontrado/i)).toBeDefined();
  });

  it('should clear filters when clear button is clicked', async () => {
    const user = userEvent.setup();
    renderPage();

    const searchInput = await screen.findByPlaceholderText(
      /O que você quer aprender ou resolver hoje/i
    );
    await user.type(searchInput, 'Test');

    const clearBtn = await screen.findByRole('button', { name: /^Limpar$/i });
    await user.click(clearBtn);

    expect((searchInput as HTMLInputElement).value).toBe('');
  });

  it('should handle pagination', async () => {
    const user = userEvent.setup();
    mockSearchListings.mockResolvedValue({
      content: [
        {
          id: '1',
          title: 'Service 1',
          description: 'Desc',
          price: 10,
          status: 'ACTIVE',
          categoryId: 'cat1',
          categoryName: 'Cat',
          sellerName: 'S',
          sellerPicture: '',
          modality: 'ONLINE',
          imageUrls: [],
        },
      ],
      totalPages: 2,
      totalElements: 13,
      number: 0,
      size: 12,
    });

    renderPage();

    // The pagination buttons are numbers
    const page2Btn = await screen.findByText('2');
    await user.click(page2Btn);

    await waitFor(() => {
      expect(mockSearchListings).toHaveBeenCalledWith(
        expect.objectContaining({ page: 1 }),
        undefined
      );
    });
  });
});

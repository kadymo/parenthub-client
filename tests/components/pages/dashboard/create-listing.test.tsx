import { expect, it, describe, beforeEach, jest } from '@jest/globals';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AuthContext } from '@/context/auth/auth.context';
import { UserRole } from '@/types/user-role.enum';
import CreateListingPage from '@pages/dashboard/create-listing';
import { I18nextProvider } from 'react-i18next';
import i18n from '@utils/i18n/i18n';
import listingService from '@/services/listing/listing.service';
import '@testing-library/jest-dom';

// Mock logger
jest.mock('@/services/monitoring/logger/logger.service', () => ({
  __esModule: true,
  logger: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
  },
  default: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
  },
}));

const mockGetCategories = jest.spyOn(listingService, 'getCategories');
const mockCreateListing = jest.spyOn(listingService, 'createListing');

type AuthContextValue = NonNullable<React.ContextType<typeof AuthContext>>;

function createAuthContextValue(
  overrides: Partial<AuthContextValue> = {}
): AuthContextValue {
  return {
    isAuthenticated: true,
    isLoading: false,
    user: {
      id: '1',
      name: 'Seller User',
      email: 'seller@test.com',
      picture: 'pic.png',
      role: [UserRole.SELLER],
    },
    login: jest.fn(async () => {}),
    logout: jest.fn(),
    getToken: jest.fn(async () => 'fake-token'),
    error: null,
    ...overrides,
    getAccessTokenSilently: () => Promise.resolve("Tomo chan please be happy")
  };
}

describe('CreateListingPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    i18n.changeLanguage('pt');
    mockGetCategories.mockResolvedValue([
      { id: 'cat-1', name: 'Category 1', description: 'Desc 1' },
      { id: 'cat-2', name: 'Category 2', description: 'Desc 2' },
    ]);
  });

  const renderPage = (authOverrides = {}) => {
    const authValue = createAuthContextValue(authOverrides);
    return render(
      <MemoryRouter initialEntries={['/dashboard/create-listing']}>
        <I18nextProvider i18n={i18n}>
          <AuthContext.Provider value={authValue}>
            <Routes>
              <Route
                path="/dashboard/create-listing"
                element={<CreateListingPage />}
              />
              <Route
                path="/dashboard/listings"
                element={<div>Dashboard Page</div>}
              />
            </Routes>
          </AuthContext.Provider>
        </I18nextProvider>
      </MemoryRouter>
    );
  };

  it('should render form fields correctly', async () => {
    renderPage();

    await waitFor(() => {
      expect(
        screen.getByPlaceholderText(/E.g. Vintage Leather Jacket/i)
      ).toBeDefined();
    });

    expect(screen.getByPlaceholderText(/0.00/i)).toBeDefined();
    expect(
      screen.getByPlaceholderText(/Describe your product in detail.../i)
    ).toBeDefined();
    expect(screen.getByLabelText(/Category/i)).toBeDefined();
    expect(screen.getByLabelText(/Modalidade/i)).toBeDefined();
  });

  it('should show browser validation for missing title', async () => {
    const user = userEvent.setup();
    renderPage();

    await waitFor(() =>
      expect(screen.getByLabelText(/Category/i)).toBeDefined()
    );

    const submitButton = screen.getByRole('button', {
      name: /Save Draft Listing/i,
    });

    await user.click(submitButton);
    expect(mockCreateListing).not.toHaveBeenCalled();
  });

  it('should show error when price is zero', async () => {
    const user = userEvent.setup();
    renderPage();

    await waitFor(() =>
      expect(screen.getByPlaceholderText(/0.00/i)).toBeDefined()
    );

    await user.type(
      screen.getByPlaceholderText(/E.g. Vintage Leather Jacket/i),
      'Valid Title'
    );
    await user.type(
      screen.getByPlaceholderText(/Describe your product in detail.../i),
      'Valid Description'
    );
    const priceInput = screen.getByPlaceholderText(/0.00/i);
    await user.clear(priceInput);
    await user.type(priceInput, '0');

    const form = screen.getByTestId('create-listing-form');
    fireEvent.submit(form);

    expect(
      await screen.findByText(/Price must be greater than zero/i)
    ).toBeDefined();
    expect(mockCreateListing).not.toHaveBeenCalled();
  });

  it('should show error when image exceeds 5MB', async () => {
    const user = userEvent.setup();
    renderPage();

    await waitFor(() =>
      expect(screen.getByText(/Click to upload images/i)).toBeDefined()
    );

    const largeFile = new File(['a'.repeat(6 * 1024 * 1024)], 'large.png', {
      type: 'image/png',
    });
    const input = screen.getByTestId('file-input');

    await user.upload(input, largeFile);

    expect(
      await screen.findByText(/One or more images exceed 5MB limit/i)
    ).toBeDefined();
  });

  it('should show error when more than 5 images are uploaded', async () => {
    const user = userEvent.setup();
    renderPage();

    await waitFor(() =>
      expect(screen.getByText(/Click to upload images/i)).toBeDefined()
    );

    const files = Array.from(
      { length: 6 },
      (_, i) => new File(['hello'], `file${i}.png`, { type: 'image/png' })
    );

    const input = screen.getByTestId('file-input');

    await user.upload(input, files);

    expect(await screen.findByText(/Maximum 5 images allowed/i)).toBeDefined();
  });

  it('should show preview when image is uploaded', async () => {
    const user = userEvent.setup();
    renderPage();

    await waitFor(() =>
      expect(screen.getByText(/Click to upload images/i)).toBeDefined()
    );

    const file = new File(['hello'], 'hello.png', { type: 'image/png' });
    const input = screen.getByTestId('file-input');

    await user.upload(input, file);

    expect(await screen.findByAltText(/Preview 0/i)).toBeDefined();
  });

  it('should call createListing and redirect on success', async () => {
    const user = userEvent.setup();
    mockCreateListing.mockResolvedValue({
      id: 'new-id',
      title: 'Listing',
      description: 'Description',
      price: 50.0,
      status: 'DRAFT',
      categoryId: 'cat-1',
      categoryName: 'Category 1',
      sellerName: 'Seller User',
      sellerPicture: 'seller.png',
      modality: 'ONLINE',
      imageUrls: [],
    });
    renderPage();

    await waitFor(() =>
      expect(
        screen.getByPlaceholderText(/E.g. Vintage Leather Jacket/i)
      ).toBeDefined()
    );

    await user.type(
      screen.getByPlaceholderText(/E.g. Vintage Leather Jacket/i),
      'Listing'
    );
    await user.type(
      screen.getByPlaceholderText(/Describe your product in detail.../i),
      'Description'
    );
    await user.type(screen.getByPlaceholderText(/0.00/i), '50.00');

    const submitButton = screen.getByRole('button', {
      name: /Save Draft Listing/i,
    });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockCreateListing).toHaveBeenCalled();
    });

    expect(screen.getByText(/Listing created successfully/i)).toBeDefined();

    await waitFor(
      () => {
        expect(screen.getByText('Dashboard Page')).toBeDefined();
      },
      { timeout: 3000 }
    );
  });
});

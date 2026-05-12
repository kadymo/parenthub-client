import { expect, it, describe, jest, beforeEach } from '@jest/globals';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ExploreView } from '@/pages/explore/view/explore.view';
import { MemoryRouter, Routes, Route, useSearchParams } from 'react-router';
import listingService from '@/services/listing/listing.service';
import { AuthContext } from '@/context/auth/auth.context';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/utils/i18n/i18n';

const mockSearchListings = jest.spyOn(listingService, 'searchListings');
const mockGetCategories = jest.spyOn(listingService, 'getCategories');

const mockUser = {
  id: '1',
  name: 'Kádymo',
  email: 'kadymo@example.com',
  picture: 'http://picture.url',
  role: 'BUYER',
};

const mockAuthValue = {
  user: mockUser,
  isAuthenticated: true,
  isLoading: false,
  login: jest.fn<() => Promise<void>>().mockResolvedValue(undefined),
  logout: jest.fn(),
  getToken: jest.fn<() => Promise<string>>().mockResolvedValue('token'),
  error: null,
};

const mockListings = [
  {
    id: '1',
    title: 'Mentor React',
    description: 'Learn React',
    price: 100,
    status: 'ACTIVE',
    categoryId: 'cat1',
    categoryName: 'Development',
    sellerName: 'Kádymo',
    imageUrls: [],
  },
];

const mockCategories = [
  { id: 'cat1', name: 'Development', description: 'Dev category' },
];

function SearchParamsTracker({
  onChange,
}: {
  onChange: (params: URLSearchParams) => void;
}) {
  const [params] = useSearchParams();
  onChange(params);
  return null;
}

describe('ExploreView Component', () => {
  let capturedParams = new URLSearchParams();

  beforeEach(() => {
    jest.clearAllMocks();
    i18n.changeLanguage('pt');
    mockGetCategories.mockResolvedValue(mockCategories);
    mockSearchListings.mockResolvedValue({
      content: mockListings,
      totalPages: 1,
      totalElements: 1,
      number: 0,
      size: 12,
    });
  });

  const renderComponent = (initialEntries = ['/explore']) => {
    return render(
      <MemoryRouter initialEntries={initialEntries}>
        <I18nextProvider i18n={i18n}>
          <AuthContext.Provider value={mockAuthValue}>
            <SearchParamsTracker
              onChange={(p) => {
                capturedParams = p;
              }}
            />
            <Routes>
              <Route path="/explore" element={<ExploreView />} />
            </Routes>
          </AuthContext.Provider>
        </I18nextProvider>
      </MemoryRouter>
    );
  };

  it('renders search bar and filters', async () => {
    renderComponent();

    expect(screen.getByPlaceholderText(/Buscar por título/i)).toBeDefined();
    expect(screen.getByText(/Todas categorias/i)).toBeDefined();
    expect(screen.getByPlaceholderText(/Min/i)).toBeDefined();
    expect(screen.getByPlaceholderText(/Max/i)).toBeDefined();
  });

  it('triggers debounced search and updates URL', async () => {
    renderComponent();

    const input = screen.getByPlaceholderText(/Buscar por título/i);
    fireEvent.change(input, { target: { value: 'React' } });

    await waitFor(
      () => {
        expect(mockSearchListings).toHaveBeenCalledWith(
          expect.objectContaining({ title: 'React' })
        );
      },
      { timeout: 1000 }
    );

    expect(capturedParams.get('q')).toBe('React');
  });

  it('shows "no results found" when search returns empty', async () => {
    mockSearchListings.mockResolvedValue({
      content: [],
      totalPages: 0,
      totalElements: 0,
      number: 0,
      size: 12,
    });

    renderComponent();

    await waitFor(() => {
      expect(screen.getByText(/Nenhum mentor encontrado/i)).toBeDefined();
    });
  });

  it('clears filters and URL when clear button is clicked', async () => {
    renderComponent(['/explore?q=React']);

    await waitFor(() => {
      expect(screen.getByText(/Limpar/i)).toBeDefined();
    });

    fireEvent.click(screen.getByText(/Limpar/i));

    const input = screen.getByPlaceholderText(
      /Buscar por título/i
    ) as HTMLInputElement;
    expect(input.value).toBe('');

    await waitFor(() => {
      expect(mockSearchListings).toHaveBeenCalledWith(
        expect.objectContaining({ title: undefined })
      );
    });

    expect(capturedParams.get('q')).toBeNull();
  });

  it('persists search term from URL on initial load', async () => {
    renderComponent(['/explore?q=InitialSearch']);

    const input = screen.getByPlaceholderText(
      /Buscar por título/i
    ) as HTMLInputElement;

    await waitFor(() => {
      expect(input.value).toBe('InitialSearch');
    });

    await waitFor(() => {
      expect(mockSearchListings).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'InitialSearch' })
      );
    });
  });
});

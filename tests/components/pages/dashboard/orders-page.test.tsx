import { expect, it, describe, beforeEach, jest, afterEach } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AuthContext } from '@/context/auth/auth.context';
import OrdersPage from '@/pages/dashboard/pages/orders/orders.page';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/utils/i18n/i18n';
import { UserRole } from '@/types/user-role.enum';
import { ordersService } from '@/features/orders/services/orders.service';
import { reviewsService } from '@/services/review/reviews.service';
import { conversationService } from '@/services/conversation/conversation.service';
import type { OrderDetail } from '@/features/orders/types/orders.types';
import '@testing-library/jest-dom';

const MOCK_PURCHASES: OrderDetail[] = [
  {
    id: 'o1',
    listingId: 'l1',
    listingTitle: 'Listing 1',
    buyerId: 'b1',
    buyerName: 'Alice Johnson',
    sellerId: 's1',
    sellerName: 'Bob Seller',
    totalAmount: 150,
    status: 'PAID',
    createdAt: new Date().toISOString(),
    paidAt: new Date().toISOString(),
  },
  {
    id: 'o2',
    listingId: 'l2',
    listingTitle: 'Listing 2',
    buyerId: 'b1',
    buyerName: 'Alice Johnson',
    sellerId: 's2',
    sellerName: 'Charlie Seller',
    totalAmount: 200,
    status: 'COMPLETED',
    createdAt: new Date().toISOString(),
    paidAt: new Date().toISOString(),
  },
];

const MOCK_SALES: OrderDetail[] = [
  {
    id: 'o3',
    listingId: 'l3',
    listingTitle: 'Listing 3',
    buyerId: 'b2',
    buyerName: 'Dave Buyer',
    sellerId: 's1',
    sellerName: 'Bob Seller',
    totalAmount: 300,
    status: 'PAID',
    createdAt: new Date().toISOString(),
    paidAt: new Date().toISOString(),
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
      id: 's1',
      name: 'Bob Seller',
      email: 'seller@test.com',
      picture: 'pic',
      role: [UserRole.SELLER],
    },
    login: jest.fn(async () => {}),
    logout: jest.fn(),
    getToken: jest.fn(async () => 'fake-token'),
    error: null,
    ...overrides,
    getAccessTokenSilently: () => Promise.resolve('token'),
  };
}

describe('OrdersPage Component', () => {
  let getMyOrdersSpy: jest.MockedFunction<typeof ordersService.getMyOrders>;
  let getReceivedOrdersSpy: jest.MockedFunction<typeof ordersService.getReceivedOrders>;
  let completeOrderSpy: jest.MockedFunction<typeof ordersService.completeOrder>;
  let createReviewSpy: jest.MockedFunction<typeof reviewsService.createReview>;
  let createOrGetConversationSpy: jest.MockedFunction<typeof conversationService.createOrGetConversation>;

  beforeEach(() => {
    jest.clearAllMocks();

    getMyOrdersSpy = jest.spyOn(ordersService, 'getMyOrders') as any;
    getMyOrdersSpy.mockResolvedValue(MOCK_PURCHASES);

    getReceivedOrdersSpy = jest.spyOn(ordersService, 'getReceivedOrders') as any;
    getReceivedOrdersSpy.mockResolvedValue(MOCK_SALES);

    completeOrderSpy = jest.spyOn(ordersService, 'completeOrder') as any;
    completeOrderSpy.mockResolvedValue(undefined);

    createReviewSpy = jest.spyOn(reviewsService, 'createReview') as any;
    createReviewSpy.mockResolvedValue({} as any);

    createOrGetConversationSpy = jest.spyOn(conversationService, 'createOrGetConversation') as any;
    createOrGetConversationSpy.mockResolvedValue({ id: 'c1' } as any);
  });

  afterEach(() => {
    getMyOrdersSpy.mockRestore();
    getReceivedOrdersSpy.mockRestore();
    completeOrderSpy.mockRestore();
    createReviewSpy.mockRestore();
    createOrGetConversationSpy.mockRestore();
  });

  const renderPage = (authOverrides = {}, initialRoute = '/dashboard/orders') => {
    const authValue = createAuthContextValue(authOverrides);
    return render(
      <MemoryRouter initialEntries={[initialRoute]}>
        <I18nextProvider i18n={i18n}>
          <AuthContext.Provider value={authValue}>
            <Routes>
              <Route path="/dashboard/orders" element={<OrdersPage />} />
            </Routes>
          </AuthContext.Provider>
        </I18nextProvider>
      </MemoryRouter>
    );
  };

  it('should render purchases by default', async () => {
    renderPage({ role: [UserRole.SELLER] });

    await waitFor(() => {
      expect(screen.getByText('Listing 1')).toBeDefined();
      expect(screen.getByText('Listing 2')).toBeDefined();
      expect(screen.queryByText('Listing 3')).toBeNull();
    });
  });

  it('should render sales when tab=sales param is provided', async () => {
    renderPage({ role: [UserRole.SELLER] }, '/dashboard/orders?tab=sales');

    await waitFor(() => {
      expect(screen.getByText('Listing 3')).toBeDefined();
      expect(screen.queryByText('Listing 1')).toBeNull();
    });
  });

  it('should switch tabs when clicking on tabs', async () => {
    const user = userEvent.setup();
    renderPage({ role: [UserRole.SELLER] });

    await waitFor(() => {
      expect(screen.getByText('Listing 1')).toBeDefined();
    });

    const salesTab = screen.getByRole('button', { name: /Pedidos de clientes/i });
    await user.click(salesTab);

    await waitFor(() => {
      expect(screen.getByText('Listing 3')).toBeDefined();
    });
  });

  it('should call completeOrder when seller completes order', async () => {
    const user = userEvent.setup();
    renderPage({ role: [UserRole.SELLER] }, '/dashboard/orders?tab=sales');

    await waitFor(() => screen.getByText('Concluir Serviço'));

    const completeBtn = screen.getByText('Concluir Serviço');
    await user.click(completeBtn);

    await waitFor(() => {
      expect(completeOrderSpy).toHaveBeenCalledWith('o3', 'fake-token');
    });
  });

  it('should redirect to chats when clicking Agendar', async () => {
    const user = userEvent.setup();
    renderPage({ role: [UserRole.BUYER] });

    await waitFor(() => screen.getByText('Agendar'));

    const scheduleBtn = screen.getByText('Agendar');
    await user.click(scheduleBtn);

    await waitFor(() => {
      expect(createOrGetConversationSpy).toHaveBeenCalledWith({ listingId: 'l1' }, 'fake-token');
    });
  });

  it('should open review modal and submit a review', async () => {
    const user = userEvent.setup();
    renderPage({ role: [UserRole.BUYER] });

    await waitFor(() => screen.getByText('Avaliar'));

    const reviewBtn = screen.getByText('Avaliar');
    await user.click(reviewBtn);

    // Modal is open
    expect(screen.getByRole('heading', { name: /Avaliar Serviço/i })).toBeDefined();

    const textarea = screen.getByPlaceholderText(/Escreva sua experiência detalhada/i);
    await user.type(textarea, 'Excellent service and great communication!');

    const submitBtn = screen.getByRole('button', { name: /Enviar Avaliação/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(createReviewSpy).toHaveBeenCalledWith('o2', 5, 'Excellent service and great communication!', 'fake-token');
    });
  });
});

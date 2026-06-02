import { expect, it, describe, beforeEach, jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AuthContext } from '@/context/auth/auth.context';
import { conversationService } from '@/services/conversation/conversation.service';
import ChatsView from '@/pages/dashboard/pages/chats/view/chats.view';
import { UserRole } from '@/types/user-role.enum';
import '@testing-library/jest-dom';

Object.defineProperty(window.HTMLElement.prototype, 'scrollIntoView', {
  value: jest.fn(),
  writable: true,
  configurable: true,
});

const mockUnsubscribe = jest.fn();
const mockSubscribe = jest.fn();
const mockPublish = jest.fn();

interface TestMockWebSocketState {
  client: {
    connected: boolean;
    subscribe: typeof mockSubscribe;
    publish: typeof mockPublish;
  };
  isConnected: boolean;
}

(
  globalThis as unknown as { mockWebSocketState: TestMockWebSocketState }
).mockWebSocketState = {
  client: {
    connected: true,
    subscribe: mockSubscribe,
    publish: mockPublish,
  },
  isConnected: true,
};

const mockGetConversations = jest.spyOn(
  conversationService,
  'getConversations'
);
const mockGetMessages = jest.spyOn(conversationService, 'getMessages');
const mockMarkAsRead = jest.spyOn(conversationService, 'markAsRead');

type AuthContextValue = NonNullable<React.ContextType<typeof AuthContext>>;

function createAuthContextValue(
  overrides: Partial<AuthContextValue> = {}
): AuthContextValue {
  return {
    isAuthenticated: true,
    isLoading: false,
    user: {
      id: 'buyer-id-123',
      name: 'Test Buyer',
      email: 'buyer@test.com',
      picture: 'buyer-pic.png',
      role: [UserRole.BUYER],
    },
    login: jest.fn(async () => {}),
    logout: jest.fn(),
    getToken: jest.fn(async () => 'fake-token'),
    getAccessTokenSilently: jest.fn(async () => 'fake-token'),
    error: null,
    ...overrides,
  };
}

describe('ChatsView', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockUnsubscribe.mockReset();
    mockPublish.mockReset();
    mockSubscribe.mockReset();

    mockSubscribe.mockReturnValue({
      id: 'sub-123',
      unsubscribe: mockUnsubscribe,
    });

    const g = globalThis as unknown as {
      mockWebSocketState: TestMockWebSocketState;
    };
    g.mockWebSocketState.isConnected = true;
    g.mockWebSocketState.client.connected = true;
  });

  const renderPage = (
    authOverrides = {},
    initialEntries: string[] = ['/dashboard/chats']
  ) => {
    const authValue = createAuthContextValue(authOverrides);
    return render(
      <MemoryRouter initialEntries={initialEntries}>
        <AuthContext.Provider value={authValue}>
          <Routes>
            <Route path="/dashboard/chats" element={<ChatsView />} />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    );
  };

  it('renders loading spinner initially', () => {
    mockGetConversations.mockReturnValue(
      new Promise(() => {}) // never resolves
    );

    const { container } = renderPage();
    expect(container.querySelector('.animate-spin')).not.toBeNull();
  });

  it('renders empty state when there are no conversations', async () => {
    mockGetConversations.mockResolvedValue([]);

    renderPage();

    await waitFor(() => {
      expect(
        screen.getByText('Você ainda não possui conversas.')
      ).toBeDefined();
      expect(
        screen.getByText('Inicie uma conversa através de um anúncio.')
      ).toBeDefined();
    });
  });

  it('renders conversations list and automatically selects first conversation and loads messages', async () => {
    const mockConversations = [
      {
        id: 'conv-1',
        listingId: 'list-1',
        listingTitle: 'Awesome Listing 1',
        listingDescription: 'This is listing 1',
        listingPrice: 99.9,
        listingThumbnail: 'thumbnail-1.png',
        buyer: {
          id: 'buyer-id-123',
          name: 'Test Buyer',
          email: 'buyer@test.com',
        },
        seller: {
          id: 'seller-id-456',
          name: 'Test Seller',
          email: 'seller@test.com',
          picture: 'seller-pic.png',
        },
        unreadCount: 2,
        lastMessage: {
          content: 'Last msg 1',
          createdAt: '2026-05-27T02:00:00Z',
        },
      },
      {
        id: 'conv-2',
        listingId: 'list-2',
        listingTitle: 'Awesome Listing 2',
        listingDescription: 'This is listing 2',
        listingPrice: 150.0,
        listingThumbnail: 'thumbnail-2.png',
        buyer: {
          id: 'buyer-id-123',
          name: 'Test Buyer',
          email: 'buyer@test.com',
        },
        seller: {
          id: 'seller-id-789',
          name: 'Another Seller',
          email: 'another@test.com',
        },
        unreadCount: 0,
        lastMessage: {
          content: 'Last msg 2',
          createdAt: '2026-05-27T01:00:00Z',
        },
      },
    ];

    const mockMessages = {
      content: [
        {
          id: 'm-1',
          conversationId: 'conv-1',
          senderId: 'seller-id-456',
          senderName: 'Test Seller',
          content: 'Hello there!',
          createdAt: '2026-05-27T01:50:00Z',
        },
        {
          id: 'm-2',
          conversationId: 'conv-1',
          senderId: 'buyer-id-123',
          senderName: 'Test Buyer',
          content: 'Hi seller!',
          createdAt: '2026-05-27T01:55:00Z',
        },
      ],
      totalPages: 1,
      totalElements: 2,
      size: 50,
      number: 0,
    };

    mockGetConversations.mockResolvedValue(mockConversations);
    mockGetMessages.mockResolvedValue(mockMessages);
    mockMarkAsRead.mockResolvedValue(null);

    renderPage();

    await waitFor(() => {
      expect(screen.getAllByText('Awesome Listing 1')[0]).toBeDefined();
      expect(screen.getAllByText('Awesome Listing 2')[0]).toBeDefined();
    });

    await waitFor(() => {
      expect(screen.getByText('Hello there!')).toBeDefined();
      expect(screen.getByText('Hi seller!')).toBeDefined();
      expect(screen.getByText('R$ 99.90')).toBeDefined();
    });

    expect(mockMarkAsRead).toHaveBeenCalledWith('conv-1', 'fake-token');
    expect(mockSubscribe).toHaveBeenCalledWith(
      '/topic/conversations/conv-1',
      expect.any(Function)
    );
  });

  it('allows clicking another conversation and switching message logs', async () => {
    const user = userEvent.setup();
    const mockConversations = [
      {
        id: 'conv-1',
        listingId: 'list-1',
        listingTitle: 'Awesome Listing 1',
        listingDescription: 'Description 1',
        listingPrice: 10.0,
        buyer: { id: 'buyer-id-123', name: 'Test Buyer' },
        seller: { id: 'seller-id-456', name: 'Test Seller' },
        unreadCount: 0,
        lastMessage: null,
      },
      {
        id: 'conv-2',
        listingId: 'list-2',
        listingTitle: 'Awesome Listing 2',
        listingDescription: 'Description 2',
        listingPrice: 20.0,
        buyer: { id: 'buyer-id-123', name: 'Test Buyer' },
        seller: { id: 'seller-id-789', name: 'Another Seller' },
        unreadCount: 1,
        lastMessage: null,
      },
    ];

    mockGetConversations.mockResolvedValue(mockConversations);
    mockGetMessages
      .mockResolvedValueOnce({ content: [], totalPages: 1 })
      .mockResolvedValueOnce({
        content: [
          { id: 'm-3', senderId: 'seller-id-789', content: 'Secret message' },
        ],
        totalPages: 1,
      });
    mockMarkAsRead.mockResolvedValue(null);

    renderPage();

    await waitFor(() => {
      expect(screen.getAllByText('Awesome Listing 1')[0]).toBeDefined();
      expect(screen.getAllByText('Awesome Listing 2')[0]).toBeDefined();
    });

    const secondConversationButton = screen.getByRole('button', {
      name: /Awesome Listing 2/i,
    });
    await user.click(secondConversationButton);

    await waitFor(() => {
      expect(screen.getByText('Secret message')).toBeDefined();
      expect(screen.getByText('R$ 20.00')).toBeDefined();
    });

    expect(mockGetMessages).toHaveBeenLastCalledWith('conv-2', 'fake-token');
    expect(mockMarkAsRead).toHaveBeenLastCalledWith('conv-2', 'fake-token');
  });

  it('subscribes to WebSockets and adds incoming message on topic event', async () => {
    let stompCallback: (msg: { body: string }) => void = () => {};
    mockSubscribe.mockImplementation((_topic: unknown, cb: unknown) => {
      stompCallback = cb as (msg: { body: string }) => void;
      return { id: 'sub-id', unsubscribe: mockUnsubscribe };
    });

    const mockConversations = [
      {
        id: 'conv-1',
        listingId: 'list-1',
        listingTitle: 'Awesome Listing 1',
        buyer: { id: 'buyer-id-123', name: 'Test Buyer' },
        seller: { id: 'seller-id-456', name: 'Test Seller' },
        unreadCount: 0,
      },
    ];

    mockGetConversations.mockResolvedValue(mockConversations);
    mockGetMessages.mockResolvedValue({ content: [], totalPages: 1 });

    renderPage();

    await waitFor(() => {
      expect(screen.getAllByText('Awesome Listing 1')[0]).toBeDefined();
    });

    // Simulate WS Message
    const incomingMsg = {
      id: 'm-ws',
      conversationId: 'conv-1',
      senderId: 'seller-id-456',
      senderName: 'Test Seller',
      content: 'Real-time WebSocket message!',
      createdAt: '2026-05-27T02:05:00Z',
    };

    stompCallback({ body: JSON.stringify(incomingMsg) });

    await waitFor(() => {
      expect(screen.getByText('Real-time WebSocket message!')).toBeDefined();
    });
  });

  it('publishes message via Stomp client on form submit', async () => {
    const user = userEvent.setup();
    const mockConversations = [
      {
        id: 'conv-1',
        listingId: 'list-1',
        listingTitle: 'Awesome Listing 1',
        buyer: { id: 'buyer-id-123', name: 'Test Buyer' },
        seller: { id: 'seller-id-456', name: 'Test Seller' },
      },
    ];

    mockGetConversations.mockResolvedValue(mockConversations);
    mockGetMessages.mockResolvedValue({ content: [], totalPages: 1 });

    renderPage();

    await waitFor(() => {
      expect(screen.getAllByText('Awesome Listing 1')[0]).toBeDefined();
    });

    const input = screen.getByPlaceholderText('Digite sua mensagem...');
    const submitBtn = screen.getByRole('button', { name: 'Enviar' });

    await user.type(input, 'Hello through websocket!');
    await user.click(submitBtn);

    expect(mockPublish).toHaveBeenCalledWith({
      destination: '/app/chat/conv-1',
      body: JSON.stringify({ content: 'Hello through websocket!' }),
    });

    // Inputs should clear out
    expect((input as HTMLInputElement).value).toBe('');
  });
});

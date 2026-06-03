import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useAuth0 } from '@auth0/auth0-react';
import toast from 'react-hot-toast';
import { useNavigate, useLocation } from 'react-router';

interface WebSocketContextType {
  client: Client | null;
  isConnected: boolean;
}

const WebSocketContext = createContext<WebSocketContextType | null>(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};

export const WebSocketProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [client, setClient] = useState<Client | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) return;

    let activeClient: Client | null = null;

    const connectWebSocket = async () => {
      try {
        const token = await getAccessTokenSilently();
        const wsUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:8080'}/ws`;

        activeClient = new Client({
          webSocketFactory: () => new SockJS(wsUrl),
          connectHeaders: {
            Authorization: `Bearer ${token}`,
          },
          debug: () => {},
          reconnectDelay: 5000,
          heartbeatIncoming: 4000,
          heartbeatOutgoing: 4000,
          onConnect: () => {
            setIsConnected(true);

            activeClient?.subscribe('/user/queue/notifications', (message) => {
              const data = JSON.parse(message.body);

              if (data.type === 'ORDER_PAID') {
                toast.success(
                  data.message ||
                    `Pagamento recebido${data.listingTitle ? `: ${data.listingTitle}` : ''}`
                );
                return;
              }

              const isCurrentConversation =
                location.pathname.includes(`/dashboard/chats`) &&
                data.conversationId === location.state?.activeConversationId;

              if (!isCurrentConversation) {
                toast(
                  (tToast) => (
                    <div className="flex items-center gap-4 w-full justify-between">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-full bg-surface-800 flex-shrink-0 overflow-hidden">
                          {data.senderPicture ? (
                            <img
                              src={data.senderPicture}
                              alt="Avatar"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-surface-400">
                              👤
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-semibold text-white text-sm truncate">
                            {data.senderName || 'Nova mensagem'}
                          </span>
                          <span className="text-xs text-surface-400 truncate">
                            {data.content}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          toast.dismiss(tToast.id);
                          navigate('/dashboard/chats', {
                            state: {
                              activeConversationId: data.conversationId,
                            },
                          });
                        }}
                        className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl transition-all flex-shrink-0 border border-white/5"
                      >
                        Ver
                      </button>
                    </div>
                  ),
                  {
                    duration: 5000,
                    position: 'top-right',
                    style: {
                      background: 'rgba(39, 35, 32, 0.75)',
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#fff',
                      padding: '12px 16px',
                      borderRadius: '24px',
                      boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)',
                      maxWidth: '400px',
                      width: '100%',
                    },
                  }
                );
              }
            });
          },
          onDisconnect: () => {
            setIsConnected(false);
          },
        });

        activeClient.activate();
        setClient(activeClient);
      } catch (error) {
        console.error('Failed to get token for WebSocket connection:', error);
      }
    };

    connectWebSocket();

    return () => {
      if (activeClient) {
        activeClient.deactivate();
      }
    };
  }, [
    isAuthenticated,
    getAccessTokenSilently,
    location.pathname,
    navigate,
    location.state,
  ]);

  return (
    <WebSocketContext.Provider value={{ client, isConnected }}>
      {children}
    </WebSocketContext.Provider>
  );
};

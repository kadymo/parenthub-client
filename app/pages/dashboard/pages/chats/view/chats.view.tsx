import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/context/auth/auth.context';
import { useLocation } from 'react-router';
import { FiUser } from 'react-icons/fi';
import { formatUsername } from '@/utils/format-username';
import type { StompSubscription } from '@stomp/stompjs';
import type {
  ConversationResponse,
  MessageResponse,
} from '@/services/conversation/conversation.service';
import { conversationService } from '@/services/conversation/conversation.service';
import { useWebSocket } from '@/context/websocket.context';
import { cn } from '@/utils/cn';

export default function ChatsView() {
  const { user, getAccessTokenSilently } = useAuth();
  const { client, isConnected } = useWebSocket();
  const location = useLocation();
  const state = location.state as { activeConversationId?: string };

  const [conversations, setConversations] = useState<ConversationResponse[]>(
    []
  );
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(state?.activeConversationId || null);
  const [messages, setMessages] = useState<MessageResponse[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const subscriptionRef = useRef<StompSubscription>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const loadConversations = async () => {
      try {
        const token = await getAccessTokenSilently();
        const data = await conversationService.getConversations(token);
        if (data && Array.isArray(data)) {
          setConversations(data);
          if (data.length > 0 && !activeConversationId && data[0].id) {
            // Select first conversation by default if none selected
            setActiveConversationId(data[0].id);
          }
        }
      } catch (error) {
        console.error('Failed to load conversations:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadConversations();
  }, [getAccessTokenSilently, activeConversationId]);

  // Load messages for active conversation and subscribe to WebSocket
  useEffect(() => {
    if (!activeConversationId) return;

    const loadMessages = async () => {
      try {
        const token = await getAccessTokenSilently();
        const data = await conversationService.getMessages(
          activeConversationId,
          token
        );
        if (data && data.content && Array.isArray(data.content)) {
          setMessages([...data.content].reverse());
        }

        // Mark as read
        await conversationService.markAsRead(activeConversationId, token);

        // Update unread count in conversations list
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConversationId ? { ...c, unreadCount: 0 } : c
          )
        );
      } catch (error) {
        console.error('Failed to load messages:', error);
      }
    };

    loadMessages();

    // Setup WebSocket subscription for this conversation
    if (client?.connected && isConnected) {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
      }

      subscriptionRef.current = client.subscribe(
        `/topic/conversations/${activeConversationId}`,
        async (message) => {
          const newMsg = JSON.parse(message.body);
          setMessages((prev) => [...prev, newMsg]);

          // Mark as read immediately if we are viewing it
          try {
            const token = await getAccessTokenSilently();
            await conversationService.markAsRead(activeConversationId, token);
          } catch (e) {
            console.error('Failed to mark read on new message', e);
          }
        }
      );
    }

    return () => {
      if (subscriptionRef.current && client?.connected) {
        subscriptionRef.current.unsubscribe();
      }
    };
  }, [activeConversationId, client, isConnected, getAccessTokenSilently]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversationId || !client || !isConnected)
      return;

    try {
      client.publish({
        destination: `/app/chat/${activeConversationId}`,
        body: JSON.stringify({ content: newMessage.trim() }),
      });
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message via websocket:', error);
    }
  };

  const activeConversation = conversations.find(
    (c) => c.id === activeConversationId
  );

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-surface-400 gap-4">
        <div className="text-6xl">💬</div>
        <h2 className="text-xl font-medium">
          Você ainda não possui conversas.
        </h2>
        <p className="text-sm">Inicie uma conversa através de um anúncio.</p>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-140px)] bg-surface-950 rounded-2xl overflow-hidden border border-white/5 shadow-2xl">
      {/* Sidebar: Conversations List */}
      <div className="w-1/3 min-w-[300px] border-r border-white/5 flex flex-col">
        <div className="p-4 border-b border-white/5 bg-surface-900/50">
          <h2 className="text-lg font-semibold text-white">Mensagens</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.map((conv) => {
            const isActive = conv.id === activeConversationId;
            const otherUserPicture =
              conv.buyer?.name === user?.name
                ? conv.seller?.picture
                : conv.buyer?.picture;
            const otherUserName =
              conv.buyer?.name === user?.name
                ? conv.seller?.name
                : conv.buyer?.name;

            return (
              <button
                key={conv.id}
                onClick={() => setActiveConversationId(conv.id!)}
                className={cn(
                  'w-full p-4 flex items-center gap-3 border-b border-white/5 transition-colors text-left',
                  isActive ? 'bg-surface-800' : 'hover:bg-white/5'
                )}
              >
                {/* Display profile picture or a fallback */}
                <div className="w-12 h-12 bg-surface-800 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center">
                  {otherUserPicture ? (
                    <img
                      src={otherUserPicture}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FiUser className="text-xl text-surface-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="font-medium text-white truncate">
                      {formatUsername(otherUserName)}
                    </span>
                    {conv.lastMessage?.createdAt && (
                      <span className="text-xs text-surface-500 whitespace-nowrap ml-2">
                        {new Date(
                          conv.lastMessage.createdAt
                        ).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-surface-400 truncate">
                      {conv.lastMessage?.content || 'Nenhuma mensagem'}
                    </span>
                    {(conv.unreadCount ?? 0) > 0 && (
                      <span className="bg-primary text-secondary text-xs font-bold px-2 py-0.5 rounded-full ml-2">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-surface-900/30">
        {activeConversation ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-white/5 bg-surface-900/80 flex items-center gap-4">
              <div className="w-12 h-12 bg-surface-800 rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0">
                {activeConversation.listingThumbnail ? (
                  <img
                    src={activeConversation.listingThumbnail}
                    alt="Listing"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xl">📝</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white text-lg truncate">
                  {activeConversation.listingTitle}
                </h3>
                {activeConversation.listingDescription && (
                  <p className="text-sm text-surface-400 truncate">
                    {activeConversation.listingDescription.substring(0, 50)}...
                  </p>
                )}
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-primary font-bold">
                  R$ {activeConversation.listingPrice?.toFixed(2) || '0.00'}
                </div>
                {activeConversation.listingModality && (
                  <div className="text-xs text-surface-500">
                    {activeConversation.listingModality}
                  </div>
                )}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => {
                // Determine if message is mine by comparing user's id to senderId.
                const isMine = msg.senderId === user?.id;

                return (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex',
                      isMine ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div
                      className={cn(
                        'max-w-[70%] rounded-2xl px-4 py-2',
                        isMine
                          ? 'bg-primary text-secondary rounded-br-none'
                          : 'bg-surface-800 text-white rounded-bl-none'
                      )}
                    >
                      <p className="break-words">{msg.content}</p>
                      <span
                        className={cn(
                          'text-[10px] block mt-1',
                          isMine
                            ? 'text-secondary/70 text-right'
                            : 'text-surface-400 text-left'
                        )}
                      >
                        {msg.createdAt &&
                          new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-white/5 bg-surface-900/50">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Digite sua mensagem..."
                  className="flex-1 bg-surface-800 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-surface-400 focus:outline-none focus:border-primary transition-colors"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim() || !isConnected}
                  className="bg-primary text-secondary px-6 rounded-xl font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  Enviar
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-surface-500">
            Selecione uma conversa para começar
          </div>
        )}
      </div>
    </div>
  );
}

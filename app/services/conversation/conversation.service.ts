import { api } from '@/services/api/api.service';
import type { components } from '@/types/api.generated';

export type ConversationResponse =
  components['schemas']['ConversationResponse'];
export type MessageResponse = components['schemas']['MessageResponse'];
export type MessagePageResponse = components['schemas']['MessagePageResponse'];
export type ConversationCreateRequest =
  components['schemas']['ConversationCreateRequest'];

export const conversationService = {
  createOrGetConversation: async (
    data: ConversationCreateRequest,
    token: string
  ) => {
    return api.post<ConversationResponse>('/conversations', data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  getConversations: async (token: string) => {
    return api.get<ConversationResponse[]>('/conversations', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  getMessages: async (
    conversationId: string,
    token: string,
    page = 0,
    size = 50
  ) => {
    return api.get<MessagePageResponse>(
      `/conversations/${conversationId}/messages?page=${page}&size=${size}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  },

  markAsRead: async (conversationId: string, token: string) => {
    return api.patch<void>(`/conversations/${conversationId}/read`, undefined, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
};

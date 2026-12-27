import { apiRequest } from './client';

export function sendChatMessage(message) {
  return apiRequest('/chat', {
    method: 'POST',
    body: { message },
    auth: false,
    baseUrl: import.meta.env.VITE_CHAT_API_URL || undefined
  });
}

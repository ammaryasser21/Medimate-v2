import { aiHttpClient } from '@/lib/api/http-client';
import { withDemoFallback } from '@/lib/api/api-mode';
import { delay, generateMockChatReply } from '@/lib/api/mocks/medical-mocks';
import { executeDeduplicated } from '@/lib/api/request-manager';
import { normalizeError } from '@/lib/errors/app-error';
import { sanitizeTextInput } from '@/lib/security/sanitize';
import type { ChatCategory, ChatReply } from '@/lib/types/medical';

export interface ChatHistoryTurn {
  type: 'user' | 'bot';
  content: string;
}

export const ChatService = {
  async sendMessage(
    rawMessage: string,
    history: ChatHistoryTurn[],
    signal?: AbortSignal
  ): Promise<{ reply: ChatReply; source: 'live' | 'demo' }> {
    const message = sanitizeTextInput(rawMessage, 1000);
    const truncatedHistory = history.slice(-5).map((item) => ({
      type: item.type,
      content: sanitizeTextInput(item.content, 1000),
    }));

    // Deduplicate accidental double-submissions of the exact same message while in flight
    const inFlightKey = `chat:${message.toLowerCase()}:${truncatedHistory.length}`;

    return executeDeduplicated(
      { key: inFlightKey, ttlMs: 0, timeoutMs: 25_000 },
      async () => {
        const result = await withDemoFallback<ChatReply>(
          async () => {
            try {
              const response = await aiHttpClient.post(
                '/chat',
                {
                  message,
                  chat_history: truncatedHistory,
                },
                { signal }
              );

              const data = response.data || {};
              return {
                message:
                  typeof data.message === 'string' && data.message.trim()
                    ? data.message
                    : 'I could not formulate a response. Please rephrase your question.',
                is_medical: Boolean(data.is_medical),
                category: (data.category as ChatCategory) || 'general',
              };
            } catch (err) {
              throw normalizeError(
                err,
                'Unable to reach the AI medical assistant right now.'
              );
            }
          },
          async () => {
            await delay(600);
            return generateMockChatReply(message);
          }
        );

        return { reply: result.data, source: result.source };
      }
    );
  },
};

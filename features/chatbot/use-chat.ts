'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { ChatService } from '@/lib/api/services/chat.service';
import type { ChatCategory, ChatMessage } from '@/lib/types/medical';
import { normalizeError } from '@/lib/errors/app-error';
import { AlertService } from '@/lib/alerts';
import { useComfort } from '@/components/providers/comfort-provider';

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  type: 'bot',
  content:
    "Hello — I'm Medimate AI, your calm medical information companion. Ask me about symptoms, medications, lab results, or healthy daily habits.",
  displayedContent:
    "Hello — I'm Medimate AI, your calm medical information companion. Ask me about symptoms, medications, lab results, or healthy daily habits.",
  timestamp: new Date(),
  category: 'general',
  isMedicalResponse: false,
};

function makeMessageId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [isTyping, setIsTyping] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const { reduceMotion } = useComfort();

  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;

  const abortRef = useRef<AbortController | null>(null);
  const typingTimerRef = useRef<number | null>(null);

  const stopTypingTimer = useCallback(() => {
    if (typingTimerRef.current !== null) {
      window.clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      stopTypingTimer();
    };
  }, [stopTypingTimer]);

  const animateBotReveal = useCallback(
    (messageId: string, fullText: string) => {
      if (reduceMotion) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId ? { ...m, displayedContent: fullText } : m
          )
        );
        return;
      }

      stopTypingTimer();
      let cursor = 0;
      const chunk = Math.max(3, Math.ceil(fullText.length / 45));

      typingTimerRef.current = window.setInterval(() => {
        cursor = Math.min(fullText.length, cursor + chunk);
        const slice = fullText.slice(0, cursor);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId ? { ...m, displayedContent: slice } : m
          )
        );
        if (cursor >= fullText.length) {
          stopTypingTimer();
        }
      }, 18);
    },
    [reduceMotion, stopTypingTimer]
  );

  const sendMessage = useCallback(
    async (rawText: string) => {
      const content = rawText.trim();
      if (!content || isPending) return;

      const userMsg: ChatMessage = {
        id: makeMessageId(),
        type: 'user',
        content,
        displayedContent: content,
        timestamp: new Date(),
      };

      const priorHistory = messagesRef.current
        .filter((m) => !m.isError)
        .map((m) => ({ type: m.type, content: m.content }));

      setMessages((prev) => [...prev, userMsg]);
      setIsTyping(true);
      setIsPending(true);

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const { reply } = await ChatService.sendMessage(
          content,
          priorHistory,
          controller.signal
        );

        const botId = makeMessageId();
        const botMsg: ChatMessage = {
          id: botId,
          type: 'bot',
          content: reply.message,
          displayedContent: reduceMotion ? reply.message : '',
          timestamp: new Date(),
          category: (reply.category as ChatCategory) || 'general',
          isMedicalResponse: reply.is_medical,
        };

        setIsTyping(false);
        setMessages((prev) => [...prev, botMsg]);
        animateBotReveal(botId, reply.message);
      } catch (err) {
        if ((err as { name?: string })?.name === 'CanceledError') return;
        const appErr = normalizeError(
          err,
          'Unable to reach the AI assistant right now.'
        );
        const errorMsg: ChatMessage = {
          id: makeMessageId(),
          type: 'bot',
          content: appErr.message,
          displayedContent: appErr.message,
          timestamp: new Date(),
          isError: true,
        };
        setIsTyping(false);
        setMessages((prev) => [...prev, errorMsg]);
        AlertService.error(appErr.message);
      } finally {
        setIsTyping(false);
        setIsPending(false);
      }
    },
    [isPending, reduceMotion, animateBotReveal]
  );

  const setFeedback = useCallback(
    (id: string, feedback: 'like' | 'dislike') => {
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, feedback } : m))
      );
      AlertService.success(
        feedback === 'like'
          ? 'Thanks for letting us know this was helpful.'
          : 'Thanks for your feedback — we will keep improving.'
      );
    },
    []
  );

  const toggleExpand = useCallback((id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isExpanded: !m.isExpanded } : m))
    );
  }, []);

  const cancelPending = useCallback(() => {
    abortRef.current?.abort();
    stopTypingTimer();
    setIsTyping(false);
    setIsPending(false);
  }, [stopTypingTimer]);

  const clearChat = useCallback(() => {
    cancelPending();
    setMessages([{ ...WELCOME_MESSAGE, timestamp: new Date() }]);
  }, [cancelPending]);

  return {
    messages,
    isTyping,
    isPending,
    sendMessage,
    cancelPending,
    setFeedback,
    toggleExpand,
    clearChat,
  };
}

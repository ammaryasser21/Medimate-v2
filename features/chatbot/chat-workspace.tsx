'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { PageHeader } from '@/components/shared/page-header';
import { MedicalDisclaimer } from '@/components/shared/medical-disclaimer';
import { SlowLoadingHint } from '@/components/shared/clinical-skeletons';
import { StethoscopePulseIcon } from '@/components/icons/medical-icons';
import { useChat } from '@/features/chatbot/use-chat';
import { useLoadingTimeout } from '@/hooks/use-loading-timeout';
import { chatMessageSchema } from '@/lib/validations';
import { copyToClipboardSafe } from '@/lib/utils/clinical';
import { AlertService } from '@/lib/alerts';
import { cn } from '@/lib/utils';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Copy,
  RefreshCw,
  Send,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';

const SUGGESTED_QUESTIONS = [
  'Can I take ibuprofen and paracetamol together?',
  'What could cause persistent chest pain?',
  'What are the early signs of diabetes?',
];

const formSchema = z.object({
  message: chatMessageSchema,
});

type ChatFormValues = z.infer<typeof formSchema>;

export function ChatWorkspace() {
  const searchParams = useSearchParams();
  const {
    messages,
    isTyping,
    isPending,
    sendMessage,
    cancelPending,
    setFeedback,
    toggleExpand,
    clearChat,
  } = useChat();

  const { isSlow } = useLoadingTimeout({
    isLoading: isTyping,
    slowThresholdMs: 5000,
    hardLimitMs: 25000,
    onHardTimeout: () => {
      cancelPending();
      AlertService.error(
        'AI response timed out after 25 seconds. Please try again.'
      );
    },
  });

  const [showSuggestions, setShowSuggestions] = useState(true);
  const handledQueryRef = useRef<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const form = useForm<ChatFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { message: '' },
  });

  useEffect(() => {
    const query = searchParams.get('query');
    if (query && handledQueryRef.current !== query) {
      handledQueryRef.current = query;
      setShowSuggestions(false);
      sendMessage(query);
    }
  }, [searchParams, sendMessage]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isTyping]);

  const handleSubmit = async (values: ChatFormValues) => {
    setShowSuggestions(false);
    form.reset();
    await sendMessage(values.message);
  };

  const handlePromptClick = (prompt: string) => {
    setShowSuggestions(false);
    sendMessage(prompt);
  };

  const handleCopy = async (text: string) => {
    const ok = await copyToClipboardSafe(text);
    if (ok) AlertService.success('Response copied to clipboard.');
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <PageHeader
        title="Ask Doctor AI"
        description="Ask a question about a symptom, a dose or a lab number."
        icon={StethoscopePulseIcon}
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 rounded-full"
            onClick={() => {
              clearChat();
              setShowSuggestions(true);
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            New Chat
          </Button>
        }
      />

      {/* Capped 720px message column with sticky composer above mobile bottom tab bar */}
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-5 pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:pb-6">
        <div className="space-y-4">
          {messages.map((msg) => {
            const isUser = msg.type === 'user';
            const isLong = msg.content.length > 420;
            return (
              <div
                key={msg.id}
                className={cn(
                  'flex animate-fade-in',
                  isUser ? 'justify-end' : 'justify-start'
                )}
              >
                <div
                  className={cn(
                    'flex max-w-[92%] items-start gap-3 rounded-2xl px-4 py-3.5 sm:max-w-[84%]',
                    isUser
                      ? 'bg-primary text-primary-foreground'
                      : msg.isError
                        ? 'border border-clinical-critical/35 bg-clinical-critical-soft text-clinical-critical'
                        : 'border border-border bg-card text-foreground'
                  )}
                >
                  {!isUser && (
                    <div
                      className={cn(
                        'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl',
                        msg.isError
                          ? 'bg-card text-clinical-critical'
                          : 'bg-primary-soft text-primary'
                      )}
                    >
                      {msg.isError ? (
                        <AlertTriangle className="h-4 w-4" />
                      ) : (
                        <StethoscopePulseIcon size={16} />
                      )}
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={cn(
                          'whitespace-pre-line text-[15px] leading-[1.6]',
                          isLong && !msg.isExpanded && 'line-clamp-6'
                        )}
                      >
                        {msg.displayedContent}
                      </p>
                      {isLong && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0 rounded-full"
                          onClick={() => toggleExpand(msg.id)}
                          aria-label={
                            msg.isExpanded ? 'Collapse message' : 'Expand message'
                          }
                        >
                          {msg.isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>
                      )}
                    </div>

                    <div
                      className={cn(
                        'flex items-center justify-between gap-3 text-[13px]',
                        isUser
                          ? 'text-primary-foreground/80'
                          : 'text-muted-foreground'
                      )}
                    >
                      <span className="tabular-clinical">
                        {msg.timestamp.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>

                      {!isUser && !msg.isError && msg.id !== 'welcome' && (
                        <div className="flex items-center gap-0.5">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 rounded-full"
                            onClick={() => setFeedback(msg.id, 'like')}
                            aria-label="Mark response helpful"
                          >
                            <ThumbsUp
                              className={cn(
                                'h-3.5 w-3.5',
                                msg.feedback === 'like' &&
                                  'fill-primary text-primary'
                              )}
                            />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 rounded-full"
                            onClick={() => setFeedback(msg.id, 'dislike')}
                            aria-label="Mark response unhelpful"
                          >
                            <ThumbsDown
                              className={cn(
                                'h-3.5 w-3.5',
                                msg.feedback === 'dislike' &&
                                  'fill-clinical-critical text-clinical-critical'
                              )}
                            />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 rounded-full"
                            onClick={() => handleCopy(msg.content)}
                            aria-label="Copy response"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="space-y-2.5 animate-fade-in">
              <div className="flex justify-start">
                <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
                  <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <StethoscopePulseIcon size={16} />
                  </div>
                  <span className="text-[14px] text-muted-foreground">
                    Reviewing clinical guidance...
                  </span>
                </div>
              </div>
              <SlowLoadingHint
                isSlow={isSlow}
                message="Doctor AI is taking longer than expected."
                onCancel={cancelPending}
              />
            </div>
          )}

          {/* Three concise suggested questions (no 12-chip wall) */}
          {showSuggestions && messages.length <= 1 && (
            <div className="space-y-2 pt-2">
              <p className="text-[13px] font-medium text-muted-foreground">
                Try asking:
              </p>
              <div className="divide-y divide-border rounded-2xl border border-border bg-card">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handlePromptClick(q)}
                    className="block w-full px-4 py-3 text-left text-[14px] font-medium text-foreground transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-secondary/60"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Sticky Composer positioned cleanly above the 64px mobile bottom tab bar */}
        <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 rounded-2xl border border-border bg-card p-2.5 shadow-soft md:bottom-4">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="flex items-center gap-2"
            >
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormControl>
                      <Input
                        id="chatbot-message-input"
                        aria-label="Medical question"
                        placeholder="Ask about symptoms, medications or lab results..."
                        className="h-11 rounded-full border-0 bg-secondary/60 px-4 text-[15px] focus-visible:ring-primary"
                        disabled={isPending}
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                size="icon"
                className="h-11 w-11 shrink-0 rounded-full"
                disabled={isPending}
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </Form>
        </div>

        <MedicalDisclaimer />
      </div>
    </div>
  );
}

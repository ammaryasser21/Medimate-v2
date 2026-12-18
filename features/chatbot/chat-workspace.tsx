'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { PageHeader } from '@/components/shared/page-header';
import { MedicalDisclaimer } from '@/components/shared/medical-disclaimer';
import { SlowLoadingHint } from '@/components/shared/clinical-skeletons';
import { StethoscopePulseIcon } from '@/components/icons/medical-icons';
import { useChat } from '@/features/chatbot/use-chat';
import { useLoadingTimeout } from '@/hooks/use-loading-timeout';
import { chatMessageSchema } from '@/lib/validations';
import type { ChatCategory } from '@/lib/types/medical';
import { copyToClipboardSafe } from '@/lib/utils/clinical';
import { AlertService } from '@/lib/alerts';
import { cn } from '@/lib/utils';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Copy,
  HeartPulse,
  Pill,
  RefreshCw,
  Send,
  Sparkles,
  Stethoscope,
  Thermometer,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';

const SUGGESTED_QUESTIONS: Record<ChatCategory, string[]> = {
  general: [
    'What are the symptoms of the flu?',
    'How can I improve my sleep quality?',
    'What should I do for a mild headache?',
    'How much water should I drink daily?',
  ],
  diagnosis: [
    'What could cause persistent chest pain?',
    'What are the early signs of diabetes?',
    'Could my dizziness be related to low blood pressure?',
    'What causes frequent migraines?',
  ],
  medication: [
    'Can I take ibuprofen and paracetamol together?',
    'What are the side effects of antibiotics?',
    'How should I store my medications safely?',
    'Is it safe to take medication after its expiry date?',
  ],
  lifestyle: [
    'What exercises help with lower back pain?',
    'How can I reduce stress naturally?',
    'What diet changes help lower LDL cholesterol?',
    'How can I strengthen my immune health?',
  ],
};

const QUICK_ACTIONS = [
  { icon: Pill, label: 'Medication Info', prompt: 'Tell me safe habits for taking daily medications.' },
  { icon: Stethoscope, label: 'Symptom Check', prompt: 'I have a mild headache and fatigue since morning.' },
  { icon: HeartPulse, label: 'Cholesterol Tips', prompt: 'What diet changes help lower cholesterol?' },
  { icon: Thermometer, label: 'Fever Care', prompt: 'What should I do for a fever at home?' },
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

  const [activeCategory, setActiveCategory] = useState<ChatCategory>('general');
  const [showSuggestions, setShowSuggestions] = useState(true);
  const handledQueryRef = useRef<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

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
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop =
        scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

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
    <div className="container max-w-5xl py-4 sm:py-8">
      <PageHeader
        eyebrow="24/7 AI Care Companion"
        title="Ask Doctor AI"
        description="Have a calm, clear conversation about symptoms, prescriptions, lab numbers, or wellness habits."
        icon={StethoscopePulseIcon}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 rounded-full"
              onClick={() => setShowSuggestions((s) => !s)}
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              {showSuggestions ? 'Hide Prompts' : 'Prompts'}
            </Button>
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
          </div>
        }
      />

      <Card className="clinical-surface flex h-[calc(100dvh-15rem)] min-h-[400px] max-h-[760px] flex-col overflow-hidden rounded-2xl sm:h-[calc(100dvh-17.5rem)] sm:min-h-[460px] sm:rounded-3xl">
        {/* Conversation Stream */}
        <div
          ref={scrollContainerRef}
          className="custom-scrollbar flex-1 space-y-3.5 overflow-y-auto p-3.5 sm:space-y-4 sm:p-6"
        >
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
                    'flex max-w-[94%] items-start gap-2.5 rounded-2xl px-3.5 py-2.5 sm:max-w-[80%] sm:gap-3 sm:px-4 sm:py-3',
                    isUser
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : msg.isError
                        ? 'border border-clinical-critical/35 bg-clinical-critical-soft text-clinical-critical'
                        : 'border border-border/80 bg-secondary/45 text-foreground'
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
                          'whitespace-pre-line text-sm leading-relaxed',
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
                          className="h-6 w-6 shrink-0 rounded-full"
                          onClick={() => toggleExpand(msg.id)}
                          aria-label={msg.isExpanded ? 'Collapse message' : 'Expand message'}
                        >
                          {msg.isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      )}
                    </div>

                    <div
                      className={cn(
                        'flex items-center justify-between gap-3 text-[11px]',
                        isUser
                          ? 'text-primary-foreground/75'
                          : 'text-muted-foreground'
                      )}
                    >
                      <span>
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
                            className="h-6 w-6 rounded-full"
                            onClick={() => setFeedback(msg.id, 'like')}
                            aria-label="Mark response helpful"
                          >
                            <ThumbsUp
                              className={cn(
                                'h-3 w-3',
                                msg.feedback === 'like' && 'fill-primary text-primary'
                              )}
                            />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 rounded-full"
                            onClick={() => setFeedback(msg.id, 'dislike')}
                            aria-label="Mark response unhelpful"
                          >
                            <ThumbsDown
                              className={cn(
                                'h-3 w-3',
                                msg.feedback === 'dislike' &&
                                  'fill-clinical-critical text-clinical-critical'
                              )}
                            />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 rounded-full"
                            onClick={() => handleCopy(msg.content)}
                            aria-label="Copy response"
                          >
                            <Copy className="h-3 w-3" />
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
                <div className="flex items-center gap-3 rounded-2xl border border-border/80 bg-secondary/45 px-4 py-3">
                  <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <StethoscopePulseIcon size={16} />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span>Reviewing clinical guidance</span>
                    <span className="inline-flex gap-1">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" />
                      <span
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary"
                        style={{ animationDelay: '0.15s' }}
                      />
                      <span
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary"
                        style={{ animationDelay: '0.3s' }}
                      />
                    </span>
                  </div>
                </div>
              </div>
              <SlowLoadingHint
                isSlow={isSlow}
                message="AI Doctor is taking longer than expected."
                onCancel={cancelPending}
              />
            </div>
          )}

          {/* Suggested Prompts & Quick Actions */}
          {showSuggestions && (
            <div className="space-y-3.5 rounded-2xl border border-border/70 bg-background/70 p-3.5 sm:space-y-4 sm:p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Suggested Topics
                </span>
                <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none">
                  {(['general', 'diagnosis', 'medication', 'lifestyle'] as ChatCategory[]).map(
                    (cat) => (
                      <Button
                        key={cat}
                        type="button"
                        size="sm"
                        variant={activeCategory === cat ? 'default' : 'ghost'}
                        className="h-7 rounded-full px-3 text-xs capitalize"
                        onClick={() => setActiveCategory(cat)}
                      >
                        {cat}
                      </Button>
                    )
                  )}
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {SUGGESTED_QUESTIONS[activeCategory].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handlePromptClick(q)}
                    className="flex items-center gap-2 rounded-xl border border-border/80 bg-card px-3.5 py-2.5 text-left text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft/40 sm:text-sm"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="line-clamp-2">{q}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-border/70 pt-3 sm:grid-cols-4">
                {QUICK_ACTIONS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handlePromptClick(item.prompt)}
                      className="flex flex-col items-center gap-1.5 rounded-xl border border-border/70 bg-card p-2.5 text-center transition-colors hover:border-primary/40 hover:bg-primary-soft/35"
                    >
                      <Icon className="h-4 w-4 text-primary" />
                      <span className="text-xs font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Input Composer */}
        <div className="border-t border-border/80 bg-card p-3 sm:p-4">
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
                        placeholder="Ask about symptoms, medications, or lab results..."
                        className="h-11 rounded-full bg-secondary/50 px-4 text-base focus-visible:ring-primary sm:text-sm"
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
                className="h-11 w-11 shrink-0 rounded-full shadow-sm"
                disabled={isPending}
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </Form>
        </div>
      </Card>

      <MedicalDisclaimer className="mt-4" />
    </div>
  );
}

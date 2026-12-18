import { Suspense } from 'react';
import { ChatWorkspace } from '@/features/chatbot/chat-workspace';

export default function ChatbotPage() {
  return (
    <Suspense
      fallback={
        <div className="container max-w-5xl py-10">
          <div className="h-[520px] animate-pulse rounded-3xl bg-muted" />
        </div>
      }
    >
      <ChatWorkspace />
    </Suspense>
  );
}

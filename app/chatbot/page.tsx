import { Suspense } from 'react';
import { ChatWorkspace } from '@/features/chatbot/chat-workspace';
import { createRouteMetadata } from '@/lib/config/metadata';

export const metadata = createRouteMetadata({
  title: 'Ask Doctor AI',
  description:
    'Ask plain-language questions about symptoms, medication doses, and lab test values with Medimate’s clinical assistant.',
  path: '/chatbot',
});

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

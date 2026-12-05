'use client';

import { useEffect, useRef } from 'react';
import type { ChatMessage } from '@/types';
import { Button } from '@/components/ui/Button';
import { RefreshIcon } from '@/components/ui/Icons';
import { LoadingDots } from '@/components/ui/LoadingDots';
import { MessageBubble } from './MessageBubble';

interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function MessageList({ messages, isLoading, error, onRetry }: MessageListProps) {
  const lastMessageRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const last = messages[messages.length - 1];

  useEffect(() => {
    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    if (last?.role === 'assistant' && !isLoading) {
      // Una respuesta larga se lee desde el principio, no desde el final.
      lastMessageRef.current?.scrollIntoView({ behavior, block: 'start' });
    } else {
      bottomRef.current?.scrollIntoView({ behavior, block: 'end' });
    }
  }, [last?.id, last?.role, isLoading, error]);

  return (
    <div
      role="log"
      aria-live="polite"
      className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 md:space-y-8 md:px-8 md:py-10"
    >
      {messages.map((message, i) => (
        <div
          key={message.id}
          ref={i === messages.length - 1 ? lastMessageRef : undefined}
          className="scroll-mt-4 md:scroll-mt-6"
        >
          <MessageBubble message={message} />
        </div>
      ))}

      {isLoading && <LoadingDots />}

      {error && !isLoading && (
        <div role="alert" className="rounded-2xl border border-red-900/60 bg-red-950/40 p-4 md:max-w-xl">
          <p className="text-base leading-relaxed text-red-200">{error}</p>
          <Button variant="secondary" onClick={onRetry} className="mt-3">
            <RefreshIcon className="h-4 w-4" />
            Reintentar
          </Button>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
'use client';

import { useChat } from '@/hooks/useChat';
import { Button } from '@/components/ui/Button';
import { BookIcon, PlusIcon } from '@/components/ui/Icons';
import { ChatInput } from './ChatInput';
import { EmptyState } from './EmptyState';
import { MessageList } from './MessageList';

export function ChatWindow() {
  const { messages, isLoading, error, send, retry, reset } = useChat();
  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-dvh w-full flex-col">
      <header className="shrink-0 border-b border-slate-800/80 bg-[#070b14]/80 pt-[max(0.5rem,env(safe-area-inset-top))] backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-3 pb-2 sm:gap-3 sm:px-4 md:px-8 md:pb-3 md:pt-1">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-blue-700/40 bg-blue-950 text-amber-300 md:h-10 md:w-10">
              <BookIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-[15px] font-semibold text-slate-100 sm:text-base">
                Compañero de Escrituras
              </h1>
              <p className="hidden text-xs text-slate-400 md:block">Reflexiones a la luz de las escrituras</p>
            </div>
          </div>
          {!isEmpty && (
            <Button
              variant="ghost"
              onClick={reset}
              disabled={isLoading}
              aria-label="Nueva consulta"
              className="min-w-11 shrink-0 px-2.5 min-[390px]:px-4"
            >
              <PlusIcon className="h-5 w-5" />
              {/* En pantallas muy angostas queda solo el ícono para que el título quepa completo */}
              <span className="hidden min-[390px]:inline">Nueva</span>
            </Button>
          )}
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {isEmpty ? (
          <EmptyState onSelect={send} disabled={isLoading} />
        ) : (
          <MessageList messages={messages} isLoading={isLoading} error={error} onRetry={retry} />
        )}
      </main>

      <ChatInput onSend={send} disabled={isLoading} />
    </div>
  );
}
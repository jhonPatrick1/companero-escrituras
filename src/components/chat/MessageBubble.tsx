import type { ChatMessage } from '@/types';
import { cn } from '@/lib/cn';
import { MessageActions } from './MessageActions';
import { RichText } from './RichText';
import { ScriptureCard } from './ScriptureCard';

export function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <p className="max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md border border-blue-700/40 bg-blue-900 px-4 py-3 text-base leading-relaxed text-slate-50 md:max-w-[65%] md:px-5 md:text-[17px]">
          {message.content}
        </p>
      </div>
    );
  }

  const hasPassages = message.passages.length > 0;

  return (
    <div
      className={cn(
        'space-y-4',
        // Escritorio ancho: respuesta a la izquierda, pasajes en columna lateral.
        hasPassages && 'lg:grid lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start lg:gap-6 lg:space-y-0',
      )}
    >
      <div
        className={cn(
          'rounded-2xl rounded-bl-md border border-slate-800/80 bg-slate-900 px-4 py-4 shadow-lg shadow-black/20 md:px-7 md:py-6',
          !hasPassages && 'md:max-w-3xl',
        )}
      >
        <RichText text={message.content} />
        <MessageActions reply={message.content} passages={message.passages} />
      </div>

      {hasPassages && (
        <section aria-label="Pasajes relacionados">
          <h3 className="mb-3 px-1 text-sm font-medium text-slate-400">Pasajes relacionados</h3>
          <div className="grid items-start gap-3 md:grid-cols-2 lg:grid-cols-1">
            {message.passages.map((passage) => (
              <ScriptureCard key={passage.id} passage={passage} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

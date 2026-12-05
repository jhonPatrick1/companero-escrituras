'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { SendIcon } from '@/components/ui/Icons';
import { cn } from '@/lib/cn';
import { RAG_CONFIG } from '@/lib/rag/config';

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);
  const max = RAG_CONFIG.maxMessageChars;
  const showCounter = value.length > max * 0.8;

  // Crece con el texto hasta ~6 líneas.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const submit = () => {
    if (disabled || !value.trim()) return;
    onSend(value);
    setValue('');
    // En celular se cierra el teclado para ver la respuesta completa.
    if (window.matchMedia('(pointer: coarse)').matches) ref.current?.blur();
  };

  return (
    <div className="shrink-0 border-t border-slate-800/80 bg-[#070b14]/80 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:px-8 md:pb-5 md:pt-4">
      <div className="mx-auto w-full max-w-4xl">
        <form
          className="flex items-end gap-2 rounded-3xl border border-slate-700/80 bg-slate-900 p-1.5 pl-4 transition focus-within:border-blue-500/70 focus-within:ring-2 focus-within:ring-blue-500/20"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <textarea
            ref={ref}
            rows={1}
            value={value}
            maxLength={max}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              // Escritorio: Enter envía (Shift+Enter = salto). Celular: Enter = salto de línea.
              const isTouch = window.matchMedia('(pointer: coarse)').matches;
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && !isTouch) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="Cuéntame tu situación…"
            aria-label="Describe tu situación"
            className="max-h-40 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-base leading-6 text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          <Button type="submit" size="icon" disabled={disabled || !value.trim()} aria-label="Enviar">
            <SendIcon className="h-5 w-5" />
          </Button>
        </form>

        <div
          className={cn(
            'mt-1.5 justify-between px-3 text-xs text-slate-400 md:flex',
            showCounter ? 'flex' : 'hidden',
          )}
        >
          <span className="hidden md:inline">Enter para enviar · Shift + Enter para salto de línea</span>
          <span className={cn('ml-auto', !showCounter && 'hidden')}>
            {value.length}/{max}
          </span>
        </div>
      </div>
    </div>
  );
}
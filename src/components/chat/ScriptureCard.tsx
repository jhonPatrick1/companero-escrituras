'use client';

import { useEffect, useRef, useState } from 'react';
import type { Passage } from '@/types';
import { ChevronDownIcon } from '@/components/ui/Icons';
import { cn } from '@/lib/cn';

export function ScriptureCard({ passage }: { passage: Passage }) {
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);

  // Muestra "Leer completo" solo si el texto realmente queda recortado,
  // sea cual sea el ancho de la tarjeta (celular, tablet o columna lateral).
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const check = () => {
      if (!expanded) setOverflowing(el.scrollHeight > el.clientHeight + 1);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [expanded, passage.content]);

  const showToggle = overflowing || expanded;

  return (
    <article className="rounded-xl border border-slate-800/80 border-l-4 border-l-amber-500/70 bg-slate-900/70 p-4">
      <h4 className="break-words text-[15px] font-semibold text-amber-200">{passage.reference}</h4>
      <p className="mt-0.5 text-xs text-slate-400">{passage.work}</p>

      <p
        ref={textRef}
        className={cn(
          'font-reading mt-2 break-words text-base leading-relaxed text-slate-300',
          !expanded && 'line-clamp-4',
        )}
      >
        {passage.content}
      </p>

      {showToggle && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-amber-300/90 transition hover:text-amber-200"
        >
          {expanded ? 'Ver menos' : 'Leer completo'}
          <ChevronDownIcon className={cn('h-4 w-4 transition-transform', expanded && 'rotate-180')} />
        </button>
      )}
    </article>
  );
}
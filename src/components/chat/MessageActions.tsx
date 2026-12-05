'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { CheckIcon, CopyIcon, WhatsAppIcon } from '@/components/ui/Icons';
import { cn } from '@/lib/cn';
import { buildShareText, copyToClipboard, whatsappUrl } from '@/lib/share';
import type { Passage } from '@/types';

type CopyStatus = 'idle' | 'copied' | 'failed';

const FEEDBACK_MS = 2200;

interface MessageActionsProps {
  reply: string;
  passages: Passage[];
}

export function MessageActions({ reply, passages }: MessageActionsProps) {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const flash = (next: CopyStatus) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setStatus(next);
    timerRef.current = setTimeout(() => setStatus('idle'), FEEDBACK_MS);
  };

  const shareText = () => buildShareText(reply, passages, window.location.origin);

  const handleCopy = async () => {
    flash((await copyToClipboard(shareText())) ? 'copied' : 'failed');
  };

  const handleWhatsApp = () => {
    window.open(whatsappUrl(shareText()), '_blank', 'noopener,noreferrer');
  };

  const copyLabel =
    status === 'copied' ? 'Copiado' : status === 'failed' ? 'No se pudo copiar' : 'Copiar';

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
      <Button
        variant="secondary"
        onClick={handleCopy}
        className={cn('text-sm', status === 'copied' && 'border-amber-500/50 text-amber-200')}
      >
        {status === 'copied' ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
        {copyLabel}
      </Button>

      <Button variant="secondary" onClick={handleWhatsApp} aria-label="Compartir por WhatsApp" className="text-sm">
        <WhatsAppIcon className="h-4 w-4" />
        WhatsApp
      </Button>

      <span role="status" className="sr-only">
        {status === 'copied' ? 'Respuesta copiada' : status === 'failed' ? 'No se pudo copiar la respuesta' : ''}
      </span>
    </div>
  );
}

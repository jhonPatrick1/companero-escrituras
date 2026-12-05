'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChatErrorResponse, ChatMessage, ChatResponse } from '@/types';

const REQUEST_TIMEOUT_MS = 40_000;
const GENERIC_ERROR = 'No pudimos procesar tu solicitud. Inténtalo de nuevo.';

const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const busyRef = useRef(false);               // evita envíos dobles
  const abortRef = useRef<AbortController | null>(null);
  const lastTextRef = useRef('');

  const request = useCallback(async (text: string) => {
    busyRef.current = true;
    setIsLoading(true);
    setError(null);

    const controller = new AbortController();
    abortRef.current = controller;
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
        signal: controller.signal,
      });
      const data = (await res.json().catch(() => null)) as ChatResponse | ChatErrorResponse | null;

      if (abortRef.current !== controller) return; // la conversación se reinició

      if (!res.ok || !data || !('reply' in data)) {
        setError(data && 'error' in data ? data.error : GENERIC_ERROR);
        return;
      }
      setMessages((prev) => [
        ...prev,
        { id: uid(), role: 'assistant', content: data.reply, passages: data.passages },
      ]);
    } catch {
      if (abortRef.current !== controller) return;
      setError(
        controller.signal.aborted
          ? 'La respuesta tardó demasiado. Inténtalo de nuevo.'
          : 'Sin conexión. Revisa tu internet e inténtalo de nuevo.',
      );
    } finally {
      clearTimeout(timeout);
      if (abortRef.current === controller) {
        abortRef.current = null;
        busyRef.current = false;
        setIsLoading(false);
      }
    }
  }, []);

  const send = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text || busyRef.current) return;
      lastTextRef.current = text;
      setMessages((prev) => [...prev, { id: uid(), role: 'user', content: text }]);
      void request(text);
    },
    [request],
  );

  /** Reintenta el último mensaje sin duplicarlo en pantalla. */
  const retry = useCallback(() => {
    if (!busyRef.current && lastTextRef.current) void request(lastTextRef.current);
  }, [request]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    busyRef.current = false;
    lastTextRef.current = '';
    setIsLoading(false);
    setError(null);
    setMessages([]);
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  return { messages, isLoading, error, send, retry, reset };
}
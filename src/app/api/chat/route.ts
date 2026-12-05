import { NextResponse } from 'next/server';
import { GeminiError } from '@/lib/ai/gemini-client';
import { RAG_CONFIG } from '@/lib/rag/config';
import { answerSituation } from '@/lib/rag/pipeline';
import { isRateLimited } from '@/lib/security/rate-limit';
import type { ChatErrorResponse, ChatResponse } from '@/types';

export const maxDuration = 30; // ajústalo al máximo que permita tu plan de hosting

const fail = (error: string, status: number) =>
  NextResponse.json<ChatErrorResponse>({ error }, { status });

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (isRateLimited(ip)) {
    return fail('Demasiadas solicitudes. Espera un minuto e inténtalo de nuevo.', 429);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail('Solicitud inválida.', 400);
  }

  const raw = (body as { message?: unknown } | null)?.message;
  const message = typeof raw === 'string' ? raw.trim() : '';
  if (!message) return fail('Escribe tu situación para continuar.', 400);
  if (message.length > RAG_CONFIG.maxMessageChars) {
    return fail(`Tu mensaje es muy largo (máximo ${RAG_CONFIG.maxMessageChars} caracteres).`, 400);
  }

  try {
    const result = await answerSituation(message);
    return NextResponse.json<ChatResponse>(result);
  } catch (err) {
    console.error('[api/chat]', err); // el detalle técnico queda solo en logs del servidor
    if (err instanceof GeminiError && err.status === 429) {
      return fail('El servicio está muy ocupado en este momento. Inténtalo en unos minutos.', 429);
    }
    return fail('No pudimos procesar tu solicitud. Inténtalo de nuevo.', 500);
  }
}
import 'server-only';
import { GeminiError } from '@/lib/ai/gemini-client';
import { generateText } from '@/lib/ai/generate';
import { SAFE_FALLBACK_REPLY, buildSystemPrompt, buildUserPrompt } from '@/lib/ai/prompts';
import type { ChatResponse } from '@/types';
import { formatPassages } from './build-context';
import { gatherCandidates } from './candidates';
import { detectIntent } from './intent';
import { extractUsedLine, selectPassages } from './select-passages';

const DEBUG = process.env.RAG_DEBUG === '1';

export async function answerSituation(situation: string): Promise<ChatResponse> {
  const intent = detectIntent(situation);
  const candidates = await gatherCandidates(situation, intent);

  if (DEBUG) {
    console.log('[rag] intención:', intent ? 'sí' : 'no');
    console.log('[rag] candidatos:', candidates.map((c, i) => `[${i + 1}] ${c.reference} (${c.similarity})`).join(' | '));
  }

  try {
    const raw = await generateText({
      system: buildSystemPrompt(),
      user: buildUserPrompt(situation, formatPassages(candidates), intent?.promptNote ?? null),
    });

    const { reply, used } = extractUsedLine(raw);
    const passages = selectPassages(reply, candidates, used);

    if (DEBUG) {
      console.log('[rag] usados por el modelo:', used ?? 'sin línea USADOS');
      console.log('[rag] mostrados:', passages.map((p) => p.reference).join(' | '));
    }
    return { reply, passages };
  } catch (err) {
    // Filtros de seguridad del modelo (p. ej. temas sensibles): respuesta fija y segura.
    if (err instanceof GeminiError && err.status === 422) {
      return { reply: SAFE_FALLBACK_REPLY, passages: [] };
    }
    throw err;
  }
}
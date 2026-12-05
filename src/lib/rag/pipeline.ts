import 'server-only';
import { embedQuery } from '@/lib/ai/embeddings';
import { GeminiError } from '@/lib/ai/gemini-client';
import { generateText } from '@/lib/ai/generate';
import { SAFE_FALLBACK_REPLY, buildSystemPrompt, buildUserPrompt } from '@/lib/ai/prompts';
import type { ChatResponse } from '@/types';
import { formatPassages } from './build-context';
import { retrievePassages } from './retrieve';

export async function answerSituation(situation: string): Promise<ChatResponse> {
  const embedding = await embedQuery(situation);
  const passages = await retrievePassages(embedding);

  try {
    const reply = await generateText({
      system: buildSystemPrompt(),
      user: buildUserPrompt(situation, formatPassages(passages)),
    });
    return { reply, passages };
  } catch (err) {
    // Filtros de seguridad del modelo (p. ej. temas sensibles): respuesta fija y segura.
    if (err instanceof GeminiError && err.status === 422) {
      return { reply: SAFE_FALLBACK_REPLY, passages: [] };
    }
    throw err;
  }
}
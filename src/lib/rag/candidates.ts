import 'server-only';
import { embedQuery } from '@/lib/ai/embeddings';
import type { Passage } from '@/types';
import { RAG_CONFIG } from './config';
import type { Intent } from './intent';
import { mergeAndDedupe, retrieveRaw } from './retrieve';

/** Descarta lo que queda muy por debajo del mejor resultado y limita la cantidad. */
function trimByRelevance(sorted: Passage[]): Passage[] {
  if (sorted.length === 0) return [];
  const floor = sorted[0].similarity - RAG_CONFIG.relativeWindow;
  return sorted.filter((p) => p.similarity >= floor).slice(0, RAG_CONFIG.maxCandidates);
}

/**
 * Búsqueda base con la situación tal cual. Si hay una intención emocional,
 * se hace además una segunda con una pista de consuelo/esperanza y se combinan.
 */
export async function gatherCandidates(situation: string, intent: Intent | null): Promise<Passage[]> {
  const queries = intent ? [situation, `${situation}\n\n${intent.retrievalHint}`] : [situation];

  const embeddings = await Promise.all(queries.map((q) => embedQuery(q)));
  const lists = await Promise.all(embeddings.map((e) => retrieveRaw(e)));

  return trimByRelevance(mergeAndDedupe(lists));
}
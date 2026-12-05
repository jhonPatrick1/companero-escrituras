import type { Passage } from '@/types';
import { RAG_CONFIG } from './config';

const truncate = (text: string, max: number) =>
  text.length <= max ? text : `${text.slice(0, max).trimEnd()}…`;

/** Devuelve null si no hay pasajes (el prompt usa entonces el modo "sin pasajes"). */
export function formatPassages(passages: Passage[]): string | null {
  if (passages.length === 0) return null;
  return passages
    .map((p, i) => `[${i + 1}] ${p.reference}\n${truncate(p.content, RAG_CONFIG.maxCharsPerPassage)}`)
    .join('\n\n');
}
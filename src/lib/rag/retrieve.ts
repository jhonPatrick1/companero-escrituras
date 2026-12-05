import 'server-only';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import type { Passage } from '@/types';
import { RAG_CONFIG } from './config';

interface MatchRow {
  id: number;
  source_type: 'scripture' | 'talk';
  work: string;
  book: string;
  chapter: number | null;
  verse_start: number | null;
  verse_end: number | null;
  reference: string;
  content: string;
  similarity: number;
}

/** Una búsqueda vectorial cruda (sin deduplicar). */
export async function retrieveRaw(
  embedding: number[],
  filterWork: string | null = null,
): Promise<Passage[]> {
  const { data, error } = await getSupabaseAdmin().rpc('match_scriptures', {
    query_embedding: JSON.stringify(embedding),
    match_count: RAG_CONFIG.fetchCount,
    match_threshold: RAG_CONFIG.minSimilarity,
    filter_work: filterWork,
  });
  if (error) throw new Error(`Error en match_scriptures: ${error.message}`);

  return ((data ?? []) as MatchRow[]).map((r) => ({
    id: r.id,
    sourceType: r.source_type,
    work: r.work,
    book: r.book,
    chapter: r.chapter,
    verseStart: r.verse_start,
    verseEnd: r.verse_end,
    reference: r.reference,
    content: r.content,
    similarity: Math.round(r.similarity * 1000) / 1000,
  }));
}

/** Los chunks se solapan 1 versículo: evita fragmentos casi idénticos. */
function overlaps(a: Passage, b: Passage): boolean {
  if (a.sourceType !== 'scripture' || b.sourceType !== 'scripture') return false;
  if (a.work !== b.work || a.book !== b.book || a.chapter !== b.chapter) return false;
  return (a.verseStart ?? 0) <= (b.verseEnd ?? 0) && (b.verseStart ?? 0) <= (a.verseEnd ?? 0);
}

/** Une varias búsquedas, conserva la mejor similitud por pasaje y quita solapamientos. */
export function mergeAndDedupe(lists: Passage[][]): Passage[] {
  const byId = new Map<number, Passage>();
  for (const p of lists.flat()) {
    const prev = byId.get(p.id);
    if (!prev || p.similarity > prev.similarity) byId.set(p.id, p);
  }

  const sorted = [...byId.values()].sort((a, b) => b.similarity - a.similarity);
  const kept: Passage[] = [];
  for (const p of sorted) {
    if (!kept.some((k) => overlaps(k, p))) kept.push(p);
  }
  return kept;
}
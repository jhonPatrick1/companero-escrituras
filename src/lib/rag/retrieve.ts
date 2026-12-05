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

/** Los chunks se solapan 1 versículo: evita devolver dos fragmentos casi iguales. */
function overlaps(a: MatchRow, b: MatchRow): boolean {
  if (a.source_type !== 'scripture' || b.source_type !== 'scripture') return false;
  if (a.work !== b.work || a.book !== b.book || a.chapter !== b.chapter) return false;
  return (a.verse_start ?? 0) <= (b.verse_end ?? 0) && (b.verse_start ?? 0) <= (a.verse_end ?? 0);
}

function dedupe(rows: MatchRow[]): MatchRow[] {
  const kept: MatchRow[] = [];
  for (const row of rows) {
    // Las filas llegan ordenadas por similitud: se conserva la mejor de cada solapamiento.
    if (!kept.some((k) => overlaps(k, row))) kept.push(row);
  }
  return kept;
}

export async function retrievePassages(
  embedding: number[],
  filterWork: string | null = null,
): Promise<Passage[]> {
  const { data, error } = await getSupabaseAdmin().rpc('match_scriptures', {
    query_embedding: JSON.stringify(embedding),
    match_count: RAG_CONFIG.fetchCount,
    match_threshold: RAG_CONFIG.threshold,
    filter_work: filterWork,
  });
  if (error) throw new Error(`Error en match_scriptures: ${error.message}`);

  return dedupe((data ?? []) as MatchRow[])
    .slice(0, RAG_CONFIG.maxPassages)
    .map((r) => ({
      id: r.id,
      sourceType: r.source_type,
      work: r.work,
      book: r.book,
      reference: r.reference,
      content: r.content,
      similarity: Math.round(r.similarity * 1000) / 1000,
    }));
}
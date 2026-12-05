import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { CONFIG, getEnv } from './config';
import type { Chunk } from './types';

let client: SupabaseClient | null = null;
function db(): SupabaseClient {
  if (!client) {
    const { supabaseUrl, supabaseServiceKey } = getEnv();
    client = createClient(supabaseUrl, supabaseServiceKey, { auth: { persistSession: false } });
  }
  return client;
}

export async function findExistingHashes(hashes: string[]): Promise<Set<string>> {
  const { data, error } = await db()
    .from('scriptures')
    .select('content_hash')
    .in('content_hash', hashes);
  if (error) throw new Error(`Error consultando hashes: ${error.message}`);
  return new Set((data ?? []).map((r) => r.content_hash as string));
}

export function toRow(chunk: Chunk, embedding: number[]) {
  return {
    source_type: chunk.sourceType,
    work: chunk.work,
    book: chunk.book,
    chapter: chunk.chapter,
    verse_start: chunk.verseStart,
    verse_end: chunk.verseEnd,
    reference: chunk.reference,
    content: chunk.content,
    content_hash: chunk.contentHash,
    embedding: JSON.stringify(embedding),
    embedding_model: CONFIG.embeddingModel,
    metadata: chunk.metadata,
  };
}

export async function insertRows(rows: ReturnType<typeof toRow>[]) {
  const { error } = await db()
    .from('scriptures')
    .upsert(rows, { onConflict: 'content_hash', ignoreDuplicates: true });
  if (error) throw new Error(`Error insertando: ${error.message}`);
}
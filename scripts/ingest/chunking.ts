import { createHash } from 'node:crypto';
import { CONFIG } from './config';
import type { Chunk, TalkRecord, VerseRecord } from './types';

const clean = (t: string) => t.replace(/\s+/g, ' ').trim();
const wordCount = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
const sha256 = (t: string) => createHash('sha256').update(t).digest('hex');

/** Texto que realmente se convierte en vector: referencia + contenido. */
export const buildEmbeddingText = (c: Chunk) => `${c.reference}\n${c.content}`;

// ---------- Escrituras: ventana de versículos con solapamiento ----------

export function chunkVerses(records: VerseRecord[]): Chunk[] {
  const groups = new Map<string, VerseRecord[]>();
  for (const r of records) {
    const key = `${r.work}|${r.book}|${r.chapter}`;
    const list = groups.get(key);
    if (list) list.push(r);
    else groups.set(key, [r]);
  }

  const { maxVerses, maxWords, overlapVerses } = CONFIG.chunk;
  const chunks: Chunk[] = [];

  for (const verses of groups.values()) {
    verses.sort((a, b) => a.verse - b.verse);
    let i = 0;
    while (i < verses.length) {
      let j = i;
      let words = 0;
      while (j < verses.length && j - i < maxVerses) {
        const w = wordCount(verses[j].text);
        if (j > i && words + w > maxWords) break;
        words += w;
        j++;
      }
      chunks.push(buildVerseChunk(verses.slice(i, j)));
      if (j >= verses.length) break;
      i = Math.max(j - overlapVerses, i + 1); // siempre avanza
    }
  }
  return chunks;
}

function buildVerseChunk(vs: VerseRecord[]): Chunk {
  const first = vs[0];
  const last = vs[vs.length - 1];
  const range = first.verse === last.verse ? `${first.verse}` : `${first.verse}-${last.verse}`;
  const reference = `${first.book} ${first.chapter}:${range}`;
  const content = clean(vs.map((v) => v.text).join(' '));
  return {
    sourceType: 'scripture',
    work: first.work,
    book: first.book,
    chapter: first.chapter,
    verseStart: first.verse,
    verseEnd: last.verse,
    reference,
    content,
    contentHash: sha256([first.work, reference, content].join('|')),
    metadata: {},
  };
}

// ---------- Discursos: párrafos agrupados por tamaño ----------

export function chunkTalk(talk: TalkRecord): Chunk[] {
  const max = CONFIG.chunk.talkMaxWords;
  const paragraphs = talk.text
    .split(/\n{2,}/)
    .map(clean)
    .filter(Boolean)
    .flatMap((p) => splitLongParagraph(p, max));

  const parts: string[] = [];
  let current: string[] = [];
  let words = 0;
  for (const p of paragraphs) {
    const w = wordCount(p);
    if (current.length && words + w > max) {
      parts.push(current.join(' '));
      current = [];
      words = 0;
    }
    current.push(p);
    words += w;
  }
  if (current.length) parts.push(current.join(' '));

  const reference = `${talk.speaker}, «${talk.title}»${talk.year ? ` (${talk.year})` : ''}`;
  return parts.map((content, idx) => ({
    sourceType: 'talk' as const,
    work: 'Discursos',
    book: talk.title,
    chapter: null,
    verseStart: null,
    verseEnd: null,
    reference,
    content,
    contentHash: sha256(['talk', reference, idx, content].join('|')),
    metadata: {
      speaker: talk.speaker,
      title: talk.title,
      year: talk.year ?? null,
      url: talk.url ?? null,
      chunkIndex: idx,
      totalChunks: parts.length,
    },
  }));
}

function splitLongParagraph(paragraph: string, max: number): string[] {
  if (wordCount(paragraph) <= max) return [paragraph];
  const sentences = paragraph.match(/[^.!?]+[.!?]+["»”)]*\s*|[^.!?]+$/g) ?? [paragraph];
  const out: string[] = [];
  let buf = '';
  for (const s of sentences) {
    if (buf && wordCount(buf + s) > max) {
      out.push(clean(buf));
      buf = '';
    }
    buf += s;
  }
  if (buf.trim()) out.push(clean(buf));
  return out;
}
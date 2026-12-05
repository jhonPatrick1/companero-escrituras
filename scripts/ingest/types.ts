export interface VerseRecord {
  kind?: 'verse';
  work: string;
  book: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface TalkRecord {
  kind: 'talk';
  title: string;
  speaker: string;
  year?: number;
  url?: string;
  text: string;
}

export interface Chunk {
  sourceType: 'scripture' | 'talk';
  work: string;
  book: string;
  chapter: number | null;
  verseStart: number | null;
  verseEnd: number | null;
  reference: string;
  content: string;
  contentHash: string;
  metadata: Record<string, unknown>;
}
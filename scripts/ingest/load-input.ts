import { readFile } from 'node:fs/promises';
import type { TalkRecord, VerseRecord } from './types';

const fail = (idx: number, msg: string): never => {
  throw new Error(`Registro #${idx}: ${msg}`);
};

export async function loadInput(path: string) {
  const raw: unknown = JSON.parse(await readFile(path, 'utf-8'));
  if (!Array.isArray(raw)) throw new Error('El JSON debe ser un arreglo de registros.');

  const verses: VerseRecord[] = [];
  const talks: TalkRecord[] = [];

  raw.forEach((item: any, idx: number) => {
    if (item?.kind === 'talk') {
      if (!item.title || !item.speaker || !item.text) fail(idx, 'discurso sin title/speaker/text');
      talks.push(item as TalkRecord);
    } else {
      if (!item?.work || !item?.book || !item?.text) fail(idx, 'versículo sin work/book/text');
      if (!Number.isInteger(item.chapter) || !Number.isInteger(item.verse)) {
        fail(idx, 'chapter y verse deben ser enteros');
      }
      verses.push(item as VerseRecord);
    }
  });

  return { verses, talks };
}
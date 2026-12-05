import type { Passage } from '@/types';
import { RAG_CONFIG } from './config';

// ---------- 1) Leer y quitar la línea "USADOS: 2, 1" que añade el modelo ----------

const USED_LINE = /(?:^|\n)[\s*_`>#-]*USADOS[\s*_`]*:[\s*_`]*([^\n]*?)[\s*_`.]*\s*$/i;
const STRAY_USED_LINES = /^[\s*_`>#-]*USADOS\s*[*_`]*:.*$/gim;

export function extractUsedLine(raw: string): { reply: string; used: number[] | null } {
  const match = USED_LINE.exec(raw);
  const withoutTrailer = match ? raw.slice(0, match.index) : raw;
  const reply = withoutTrailer.replace(STRAY_USED_LINES, '').trim(); // por si quedó alguna línea suelta

  if (!match) return { reply, used: null };

  const body = match[1].toLowerCase();
  if (/ningun/.test(body)) return { reply, used: [] };

  const numbers = [...new Set((body.match(/\d+/g) ?? []).map(Number))];
  return { reply, used: numbers.length > 0 ? numbers : null };
}

// ---------- 2) Detectar pasajes citados por referencia dentro del texto ----------

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function normalizeRef(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\u2010-\u2015]/g, '-')
    .replace(/\bd\s*\.\s*y\s*c\s*\.?/g, 'doctrina y convenios') // "D. y C." → nombre completo
    .replace(/\s+/g, ' ');
}

function findCitedByReference(reply: string, candidates: Passage[]): Passage[] {
  const text = normalizeRef(reply);
  const hits: { passage: Passage; position: number }[] = [];

  for (const p of candidates) {
    if (p.chapter == null || p.verseStart == null) continue;
    const verseEnd = p.verseEnd ?? p.verseStart;

    // Lookbehinds: evita que "Juan 3:5" coincida dentro de "1 Juan 3:5".
    const pattern = new RegExp(
      `(?<![a-z0-9])(?<!\\d\\s)${escapeRegExp(normalizeRef(p.book))}\\s*${p.chapter}\\s*:\\s*(\\d+)(?:\\s*-\\s*(\\d+))?`,
      'g',
    );

    for (const m of text.matchAll(pattern)) {
      const start = Number(m[1]);
      const end = m[2] ? Number(m[2]) : start;
      if (start <= verseEnd && end >= p.verseStart) {
        hits.push({ passage: p, position: m.index ?? 0 });
        break;
      }
    }
  }
  return hits.sort((a, b) => a.position - b.position).map((h) => h.passage);
}

// ---------- 3) Elegir y ordenar lo que verá el usuario ----------

/**
 * Orden final: primero lo que el modelo declaró usar (de más a menos pertinente),
 * luego lo que se cita por referencia en el texto; si quedan menos del mínimo,
 * se completa con los más similares. `candidates` llega ordenado por similitud.
 */
export function selectPassages(reply: string, candidates: Passage[], used: number[] | null): Passage[] {
  if (candidates.length === 0) return [];
  if (used && used.length === 0) return []; // el modelo indicó que ninguno encaja

  const picked: Passage[] = [];
  const add = (p?: Passage) => {
    if (p && !picked.some((x) => x.id === p.id)) picked.push(p);
  };

  (used ?? []).forEach((n) => add(candidates[n - 1]));
  findCitedByReference(reply, candidates).forEach(add);

  const { minDisplayedPassages, maxDisplayedPassages } = RAG_CONFIG;
  const shown = picked.slice(0, maxDisplayedPassages);

  for (const p of candidates) {
    if (shown.length >= minDisplayedPassages) break;
    if (!shown.some((x) => x.id === p.id)) shown.push(p);
  }
  return shown;
}
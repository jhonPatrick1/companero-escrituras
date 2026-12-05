/**
 * convert-source.ts
 * Convierte el repo "pacokwon/lds-scripture-translations" (carpeta spa) al
 * formato VerseRecord que usa la ingesta a Supabase.
 *
 * Uso:
 *   npx tsx scripts/convert-source.ts <carpeta_json> [salida] [--with-bible]
 *
 * Ejemplo:
 *   npx tsx scripts/convert-source.ts ./data/source/spa ./data/input/verses.json
 *
 * Por defecto solo convierte la Triple Concordancia (Libro de Mormón,
 * Doctrina y Convenios, Perla de Gran Precio). Con --with-bible agrega
 * Antiguo y Nuevo Testamento.
 */
import fs from "node:fs";
import path from "node:path";

export interface VerseRecord {
  work: string;
  book: string;
  chapter: number;
  verse: number;
  text: string;
}

interface SourceVerse {
  verse_number: number;
  scripture_text: string;
}
interface SourceChapter {
  chapter_number: number;
  verses: SourceVerse[];
}
interface SourceBook {
  volume_title_short: string;
  book_title: string;
  chapters: SourceChapter[];
}

/** volume_title_short (fuente) -> nombre de la obra en español */
const WORKS: Record<string, string> = {
  bofm: "Libro de Mormón",
  "dc-testament": "Doctrina y Convenios",
  pgp: "Perla de Gran Precio",
  ot: "Antiguo Testamento",
  nt: "Nuevo Testamento",
};
const CORE_VOLUMES = ["bofm", "dc-testament", "pgp"];
const BIBLE_VOLUMES = ["ot", "nt"];

/** book_title (inglés, fuente) -> nombre del libro en español */
const BOOKS_ES: Record<string, string> = {
  // Libro de Mormón
  "1 Nephi": "1 Nefi", "2 Nephi": "2 Nefi", Jacob: "Jacob", Enos: "Enós",
  Jarom: "Jarom", Omni: "Omni", "Words of Mormon": "Palabras de Mormón",
  Mosiah: "Mosíah", Alma: "Alma", Helaman: "Helamán", "3 Nephi": "3 Nefi",
  "4 Nephi": "4 Nefi", Mormon: "Mormón", Ether: "Éter", Moroni: "Moroni",
  // Doctrina y Convenios
  "Doctrine and Covenants": "Doctrina y Convenios",
  // Perla de Gran Precio
  Moses: "Moisés", Abraham: "Abraham",
  "Joseph Smith Matthew": "José Smith—Mateo",
  "Joseph Smith History": "José Smith—Historia",
  "Articles of Faith": "Artículos de Fe",
  // Antiguo Testamento
  Genesis: "Génesis", Exodus: "Éxodo", Leviticus: "Levítico", Numbers: "Números",
  Deuteronomy: "Deuteronomio", Joshua: "Josué", Judges: "Jueces", Ruth: "Rut",
  "1 Samuel": "1 Samuel", "2 Samuel": "2 Samuel", "1 Kings": "1 Reyes",
  "2 Kings": "2 Reyes", "1 Chronicles": "1 Crónicas", "2 Chronicles": "2 Crónicas",
  Ezra: "Esdras", Nehemiah: "Nehemías", Esther: "Ester", Job: "Job",
  Psalms: "Salmos", Proverbs: "Proverbios", Ecclesiastes: "Eclesiastés",
  "Song of Solomon": "Cantares", Isaiah: "Isaías", Jeremiah: "Jeremías",
  Lamentations: "Lamentaciones", Ezekiel: "Ezequiel", Daniel: "Daniel",
  Hosea: "Oseas", Joel: "Joel", Amos: "Amós", Obadiah: "Abdías", Jonah: "Jonás",
  Micah: "Miqueas", Nahum: "Nahúm", Habakkuk: "Habacuc", Zephaniah: "Sofonías",
  Haggai: "Hageo", Zechariah: "Zacarías", Malachi: "Malaquías",
  // Nuevo Testamento
  Matthew: "Mateo", Mark: "Marcos", Luke: "Lucas", John: "Juan", Acts: "Hechos",
  Romans: "Romanos", "1 Corinthians": "1 Corintios", "2 Corinthians": "2 Corintios",
  Galatians: "Gálatas", Ephesians: "Efesios", Philippians: "Filipenses",
  Colossians: "Colosenses", "1 Thessalonians": "1 Tesalonicenses",
  "2 Thessalonians": "2 Tesalonicenses", "1 Timothy": "1 Timoteo",
  "2 Timothy": "2 Timoteo", Titus: "Tito", Philemon: "Filemón", Hebrews: "Hebreos",
  James: "Santiago", "1 Peter": "1 Pedro", "2 Peter": "2 Pedro", "1 John": "1 Juan",
  "2 John": "2 Juan", "3 John": "3 Juan", Jude: "Judas", Revelation: "Apocalipsis",
};

/** Orden canónico de libros dentro de cada obra (orden de BOOKS_ES). */
const BOOK_ORDER = Object.keys(BOOKS_ES);

function cleanText(raw: string): string {
  return raw.normalize("NFC").replace(/\s+/g, " ").trim();
}

function readBooks(dir: string): SourceBook[] {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf-8")) as SourceBook);
}

export function convert(dir: string, withBible: boolean): VerseRecord[] {
  const volumes = withBible ? [...CORE_VOLUMES, ...BIBLE_VOLUMES] : CORE_VOLUMES;
  const books = readBooks(dir)
    .filter((b) => volumes.includes(b.volume_title_short))
    .sort(
      (a, b) =>
        volumes.indexOf(a.volume_title_short) - volumes.indexOf(b.volume_title_short) ||
        BOOK_ORDER.indexOf(a.book_title) - BOOK_ORDER.indexOf(b.book_title),
    );

  const records: VerseRecord[] = [];
  const seen = new Set<string>();

  for (const b of books) {
    const work = WORKS[b.volume_title_short];
    const book = BOOKS_ES[b.book_title];
    if (!work || !book) throw new Error(`Sin mapeo para "${b.book_title}" (${b.volume_title_short})`);

    for (const c of b.chapters) {
      for (const v of c.verses) {
        const text = cleanText(v.scripture_text ?? "");
        if (!text) throw new Error(`Verso vacío: ${book} ${c.chapter_number}:${v.verse_number}`);
        const key = `${work}|${book}|${c.chapter_number}|${v.verse_number}`;
        if (seen.has(key)) throw new Error(`Verso duplicado: ${key}`);
        seen.add(key);
        records.push({ work, book, chapter: c.chapter_number, verse: v.verse_number, text });
      }
    }
  }
  return records;
}

function main() {
  const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const withBible = process.argv.includes("--with-bible");
  const [srcDir, outFile = "./data/input/verses.json"] = args;
  if (!srcDir) {
    console.error("Uso: npx tsx scripts/convert-source.ts <carpeta_json> [salida] [--with-bible]");
    process.exit(1);
  }

  const records = convert(srcDir, withBible);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(records, null, 2), "utf-8");

  const perWork = new Map<string, number>();
  for (const r of records) perWork.set(r.work, (perWork.get(r.work) ?? 0) + 1);
  console.log(`OK: ${records.length} versos -> ${outFile}`);
  for (const [w, n] of perWork) console.log(`  ${w}: ${n}`);
}

main();

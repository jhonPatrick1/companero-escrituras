import { CONFIG, getEnv, sleep } from './config';
import { buildEmbeddingText, chunkTalk, chunkVerses } from './chunking';
import { embedBatch } from './embeddings';
import { loadInput } from './load-input';
import { findExistingHashes, insertRows, toRow } from './upsert';

async function main() {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--'));
  const dryRun = args.includes('--dry-run');
  const limit = Number(args.find((a) => a.startsWith('--limit='))?.split('=')[1]) || undefined;

  if (!file) {
    console.error('Uso: npm run ingest -- <archivo.json> [--dry-run] [--limit=N]');
    process.exit(1);
  }

  const { verses, talks } = await loadInput(file);
  let chunks = [...chunkVerses(verses), ...talks.flatMap(chunkTalk)];
  if (limit) chunks = chunks.slice(0, limit);

  console.log(`Versículos: ${verses.length} | Discursos: ${talks.length} | Chunks: ${chunks.length}`);

  if (dryRun) {
    chunks.slice(0, 3).forEach((c) => console.log('\n---', c.reference, '\n' + c.content));
    return;
  }

  getEnv(); // falla temprano si faltan llaves
  const size = CONFIG.embedBatchSize;
  let inserted = 0;
  let skipped = 0;

  for (let i = 0; i < chunks.length; i += size) {
    const batch = chunks.slice(i, i + size);
    const existing = await findExistingHashes(batch.map((c) => c.contentHash));
    const pending = batch.filter((c) => !existing.has(c.contentHash));
    skipped += batch.length - pending.length;

    if (pending.length) {
      const vectors = await embedBatch(pending.map(buildEmbeddingText));
      await insertRows(pending.map((c, k) => toRow(c, vectors[k])));
      inserted += pending.length;
      await sleep(CONFIG.delayBetweenBatchesMs);
    }
    console.log(`[${Math.min(i + size, chunks.length)}/${chunks.length}] nuevos: ${inserted} | omitidos: ${skipped}`);
  }
  console.log('✔ Ingesta terminada.');
}

main().catch((e) => {
  console.error('✖', e);
  process.exit(1);
});
import { CONFIG, getEnv, sleep } from './config';

const normalize = (v: number[]): number[] => {
  const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
  return v.map((x) => x / norm);
};

/** Embeddings de documentos en lote, con reintentos ante 429/5xx. */
export async function embedBatch(texts: string[]): Promise<number[][]> {
  const { geminiApiKey } = getEnv();
  const model = CONFIG.embeddingModel;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:batchEmbedContents`;

  const body = JSON.stringify({
    requests: texts.map((text) => ({
      model: `models/${model}`,
      content: { parts: [{ text }] },
      taskType: 'RETRIEVAL_DOCUMENT',
      outputDimensionality: CONFIG.embeddingDims,
    })),
  });

  for (let attempt = 0; attempt <= CONFIG.maxRetries; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiApiKey },
      body,
    });

    if (res.ok) {
      const json = (await res.json()) as { embeddings: { values: number[] }[] };
      if (json.embeddings.length !== texts.length) {
        throw new Error('Gemini devolvió una cantidad distinta de embeddings.');
      }
      return json.embeddings.map((e) => {
        if (e.values.length !== CONFIG.embeddingDims) {
          throw new Error(`Dimensión inesperada: ${e.values.length}`);
        }
        return normalize(e.values); // con dimensiones reducidas conviene normalizar
      });
    }

    const retryable = res.status === 429 || res.status >= 500;
    if (retryable && attempt < CONFIG.maxRetries) {
      const wait = Math.min(2000 * 2 ** attempt, 60_000);
      console.warn(`  ↻ Gemini ${res.status}, reintentando en ${wait / 1000}s...`);
      await sleep(wait);
      continue;
    }
    throw new Error(`Gemini ${res.status}: ${await res.text()}`);
  }
  throw new Error('Reintentos agotados.');
}
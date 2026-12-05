import 'server-only';
import { env } from '@/lib/env';
import { geminiPost } from './gemini-client';

const normalize = (v: number[]): number[] => {
  const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
  return v.map((x) => x / norm);
};

/** Embedding de la situación del usuario (modo consulta, no documento). */
export async function embedQuery(text: string): Promise<number[]> {
  const model = env.embeddingModel;
  const data = await geminiPost<{ embedding: { values: number[] } }>(
    `models/${model}:embedContent`,
    {
      model: `models/${model}`,
      content: { parts: [{ text }] },
      taskType: 'RETRIEVAL_QUERY',
      outputDimensionality: env.embeddingDims,
    },
    { timeoutMs: 8_000, retries: 1 },
  );

  const values = data.embedding?.values;
  if (!values || values.length !== env.embeddingDims) {
    throw new Error(`Embedding inválido (dimensión ${values?.length ?? 0})`);
  }
  return normalize(values);
}
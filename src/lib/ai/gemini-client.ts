import 'server-only';
import { env } from '@/lib/env';

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

export class GeminiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'GeminiError';
  }
}

interface PostOptions {
  timeoutMs?: number;
  retries?: number;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function geminiPost<T>(path: string, body: unknown, opts: PostOptions = {}): Promise<T> {
  const { timeoutMs = 10_000, retries = 1 } = opts;

  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(`${BASE_URL}/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.geminiApiKey },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
        cache: 'no-store',
      });
    } catch {
      if (attempt < retries) {
        await sleep(800 * (attempt + 1));
        continue;
      }
      throw new GeminiError('Tiempo de espera agotado o error de red', 504);
    }

    if (res.ok) return (await res.json()) as T;

    if ((res.status === 429 || res.status >= 500) && attempt < retries) {
      await sleep(1000 * (attempt + 1));
      continue;
    }
    // El detalle solo se registra en el servidor; nunca se envía al cliente.
    throw new GeminiError(`Gemini ${res.status}: ${await res.text()}`, res.status);
  }
}
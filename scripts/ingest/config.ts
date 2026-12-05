import { config } from 'dotenv';
config({ path: '.env.local' });

export const CONFIG = {
  embeddingModel: 'gemini-embedding-001',
  embeddingDims: 768,
  chunk: {
    maxVerses: 5,        // máximo de versículos por chunk
    maxWords: 180,       // tope de palabras por chunk de versículos
    overlapVerses: 1,    // versículos compartidos entre chunks contiguos
    talkMaxWords: 250,   // tope de palabras por chunk de discurso
  },
  embedBatchSize: 50,
  delayBetweenBatchesMs: 1500,
  maxRetries: 5,
} as const;

/** Se valida solo cuando se necesita (el --dry-run no requiere llaves). */
export function getEnv() {
  const required = (name: string): string => {
    const value = process.env[name];
    if (!value) throw new Error(`Falta la variable de entorno ${name} en .env.local`);
    return value;
  };
  return {
    supabaseUrl: required('SUPABASE_URL'),
    supabaseServiceKey: required('SUPABASE_SERVICE_ROLE_KEY'),
    geminiApiKey: required('GEMINI_API_KEY'),
  };
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
import 'server-only';

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta la variable de entorno ${name}`);
  return value;
}

// Getters perezosos: el build no falla si aún no hay variables, y fallan solo al usarse.
export const env = {
  get supabaseUrl() {
    return required('SUPABASE_URL');
  },
  get supabaseServiceRoleKey() {
    return required('SUPABASE_SERVICE_ROLE_KEY');
  },
  get geminiApiKey() {
    return required('GEMINI_API_KEY');
  },
  get embeddingModel() {
    return process.env.GEMINI_EMBEDDING_MODEL ?? 'gemini-embedding-001';
  },
  get generationModel() {
    return process.env.GEMINI_GENERATION_MODEL ?? 'gemini-3.5-flash-lite';
  },
  embeddingDims: 768, // debe coincidir con vector(768) en SQL y con la ingesta
} as const;
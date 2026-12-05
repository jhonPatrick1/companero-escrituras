export const RAG_CONFIG = {
  fetchCount: 10,        // se piden más de los necesarios para poder deduplicar
  maxPassages: 4,        // pasajes finales enviados al LLM y a la UI
  threshold: 0.3,        // similitud mínima (a calibrar con consultas reales)
  maxCharsPerPassage: 900,
  maxMessageChars: 1000, // largo máximo de la situación del usuario
} as const;
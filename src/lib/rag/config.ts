export const RAG_CONFIG = {
  // Recuperación
  fetchCount: 12,          // candidatos por búsqueda (el RPC limita a 20)
  minSimilarity: 0.4,      // piso absoluto (solo corta lo claramente ajeno)
  relativeWindow: 0.1,     // descarta candidatos a más de 0.10 por debajo del mejor
  maxCandidates: 8,        // pasajes que ve el LLM

  // Lo que se muestra en las tarjetas
  minDisplayedPassages: 2,
  maxDisplayedPassages: 4,

  maxCharsPerPassage: 900,
  maxMessageChars: 1000,   // largo máximo de la situación del usuario
} as const;
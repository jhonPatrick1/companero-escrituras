export interface Passage {
  id: number;
  sourceType: 'scripture' | 'talk';
  work: string;
  book: string;
  reference: string;
  content: string;
  similarity: number;
}

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  reply: string;
  passages: Passage[];
}

export interface ChatErrorResponse {
  error: string;
}

export type ChatMessage =
  | { id: string; role: 'user'; content: string }
  | { id: string; role: 'assistant'; content: string; passages: Passage[] };
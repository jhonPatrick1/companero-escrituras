import 'server-only';
import { env } from '@/lib/env';
import { GeminiError, geminiPost } from './gemini-client';

interface GenerateResponse {
  candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
}

export async function generateText(opts: { system: string; user: string }): Promise<string> {
  const data = await geminiPost<GenerateResponse>(
    `models/${env.generationModel}:generateContent`,
    {
      systemInstruction: { parts: [{ text: opts.system }] },
      contents: [{ role: 'user', parts: [{ text: opts.user }] }],
      // Margen amplio: los modelos con "thinking" consumen parte de este límite.
      generationConfig: { temperature: 0.5, maxOutputTokens: 2048 },
    },
    { timeoutMs: 20_000, retries: 0 },
  );

  if (data.promptFeedback?.blockReason) {
    throw new GeminiError(`Bloqueado por filtros: ${data.promptFeedback.blockReason}`, 422);
  }
  const candidate = data.candidates?.[0];
  if (candidate?.finishReason === 'SAFETY') {
    throw new GeminiError('Respuesta bloqueada por seguridad', 422);
  }

  const text = candidate?.content?.parts?.map((p) => p.text ?? '').join('').trim();
  if (!text) throw new GeminiError('Respuesta vacía del modelo', 502);
  return text;
}
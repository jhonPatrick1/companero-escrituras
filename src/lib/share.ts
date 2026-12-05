import type { Passage } from '@/types';

const APP_NAME = 'Compañero de Escrituras';

/** WhatsApp usa *negrita* (un asterisco); la respuesta del modelo trae **negrita**. */
const toWhatsAppBold = (text: string) => text.replace(/\*\*([^*]+)\*\*/g, '*$1*');

/**
 * Texto que se copia o se comparte: la reflexión, las referencias y el enlace de la app.
 * Nunca incluye el mensaje del usuario: suele ser algo muy personal.
 */
export function buildShareText(
  reply: string,
  passages: Pick<Passage, 'reference'>[],
  siteUrl: string,
): string {
  const body = toWhatsAppBold(reply).trim();
  const references = passages.map((p) => p.reference);
  const referencesBlock = references.length > 0 ? `\n\n📖 ${references.join('; ')}` : '';
  return `${body}${referencesBlock}\n\n— ${APP_NAME}\n${siteUrl}`;
}

export const whatsappUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

/** Copia al portapapeles; si el navegador no lo permite, usa el método antiguo. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Se intenta el método alternativo.
  }

  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

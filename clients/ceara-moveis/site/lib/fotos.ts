import type { Foto } from '@/lib/types';

export const MAX_FOTOS = 12;
export const MAX_ALT = 160;
export const MAX_UPLOAD = 4 * 1024 * 1024; // abaixo do limite de corpo das funções da Vercel (4,5 MB)

const LOCAL = /^\/produtos\/[\w-]+\.webp$/;
const BLOB = /^https:\/\/([a-z0-9]+\.public\.blob\.vercel-storage\.com)\/produtos\/[\w-]+\.(webp|jpg|png)$/;
const DATA = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;

/** Só entram fotos do catálogo inicial ou do Blob da loja. Qualquer outra origem invalida a lista inteira. */
export function validarFotos(entrada: unknown, op: { permitirData?: boolean; blobHost?: string | null } = {}): Foto[] | null {
  if (!Array.isArray(entrada) || entrada.length > MAX_FOTOS) return null;
  const saida: Foto[] = [];
  for (const item of entrada) {
    if (!item || typeof item !== 'object') return null;
    const { url, alt } = item as { url?: unknown; alt?: unknown };
    if (typeof url !== 'string' || url.includes('..')) return null;
    const blob = BLOB.exec(url);
    const noBlob = !!blob && (!op.blobHost || blob[1] === op.blobHost);
    const ok = LOCAL.test(url) || noBlob || (!!op.permitirData && DATA.test(url));
    if (!ok || saida.some((f) => f.url === url)) return null;
    if (alt != null && typeof alt !== 'string') return null;
    const a = (alt ?? '').trim();
    if (a.length > MAX_ALT) return null;
    saida.push(a ? { url, alt: a } : { url });
  }
  return saida;
}

/** Host público do Blob da loja, derivado do token (vercel_blob_rw_<loja>_<segredo>). */
export function hostDoBlob(token: string | undefined): string | null {
  const m = /^vercel_blob_rw_([A-Za-z0-9]+)_/.exec(token ?? '');
  return m ? `${m[1].toLowerCase()}.public.blob.vercel-storage.com` : null;
}

/** Fotos que estão no Blob (as únicas que o painel pode apagar do armazenamento). */
export const urlsDoBlob = (fotos: Foto[]) => fotos.map((f) => f.url).filter((u) => BLOB.test(u));

/** Tipo real do arquivo, lido dos primeiros bytes (não confia no nome nem no Content-Type). */
export function tipoDaImagem(b: Uint8Array): 'webp' | 'jpg' | 'png' | null {
  const eq = (inicio: number, bytes: number[]) => bytes.every((v, i) => b[inicio + i] === v);
  if (b.length >= 12 && eq(0, [0x52, 0x49, 0x46, 0x46]) && eq(8, [0x57, 0x45, 0x42, 0x50])) return 'webp';
  if (b.length >= 3 && eq(0, [0xff, 0xd8, 0xff])) return 'jpg';
  if (b.length >= 8 && eq(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png';
  return null;
}

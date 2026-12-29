export const MAX_FOTOS = 12;
export const MAX_UPLOAD = 4 * 1024 * 1024; // abaixo do limite de corpo das funções da Vercel (4,5 MB)

const LOCAL = /^\/produtos\/[\w-]+\.webp$/;
const BLOB = /^https:\/\/([a-z0-9]+\.public\.blob\.vercel-storage\.com)\/produtos\/[\w-]+\.(webp|jpg|png)$/;
const DATA = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;

/** Só entram fotos do catálogo inicial ou do Blob da loja. Qualquer outra origem invalida a lista inteira. */
export function validarFotos(entrada: unknown, op: { permitirData?: boolean; blobHost?: string | null } = {}): string[] | null {
  if (!Array.isArray(entrada) || entrada.length > MAX_FOTOS) return null;
  const saida: string[] = [];
  for (const url of entrada) {
    if (typeof url !== "string" || url.includes("..")) return null;
    const blob = BLOB.exec(url);
    const noBlob = !!blob && (!op.blobHost || blob[1] === op.blobHost);
    const ok = LOCAL.test(url) || noBlob || (!!op.permitirData && DATA.test(url));
    if (!ok || saida.includes(url)) return null;
    saida.push(url);
  }
  return saida;
}

/** Host público do Blob da loja, derivado do token (vercel_blob_rw_<loja>_<segredo>). */
export function hostDoBlob(token: string | undefined): string | null {
  const m = /^vercel_blob_rw_([A-Za-z0-9]+)_/.exec(token ?? "");
  return m ? `${m[1].toLowerCase()}.public.blob.vercel-storage.com` : null;
}

/** Fotos que estão no Blob (as únicas que o painel pode apagar do armazenamento). */
export const urlsDoBlob = (fotos: string[]) => fotos.filter((u) => BLOB.test(u));

/** Tipo real do arquivo, lido dos primeiros bytes (não confia no nome nem no Content-Type). */
export function tipoDaImagem(b: Uint8Array): "webp" | "jpg" | "png" | null {
  const eq = (inicio: number, bytes: number[]) => bytes.every((v, i) => b[inicio + i] === v);
  if (b.length >= 12 && eq(0, [0x52, 0x49, 0x46, 0x46]) && eq(8, [0x57, 0x45, 0x42, 0x50])) return "webp";
  if (b.length >= 3 && eq(0, [0xff, 0xd8, 0xff])) return "jpg";
  if (b.length >= 8 && eq(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  return null;
}

/**
 * O site mostra as fotos em quadro 4:3 e corta o que sobra. Para a foto em pé do celular não perder o topo e a base,
 * ela é centralizada num quadro 4:3 de fundo branco. Devolve o tamanho da foto e o do quadro, em pixels inteiros.
 */
export function enquadrar(largura: number, altura: number) {
  const w = Math.max(1, Math.round(largura));
  const h = Math.max(1, Math.round(altura));
  const quadroW = Math.max(w, Math.round((h * 4) / 3));
  const quadroH = Math.max(h, Math.round((quadroW * 3) / 4));
  return { w, h, quadroW, quadroH };
}

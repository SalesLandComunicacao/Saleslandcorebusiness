import { randomUUID } from 'node:crypto';
import { put } from '@vercel/blob';
import { sessao } from '@/lib/auth/guard';
import { devLiberado } from '@/lib/ambiente';
import { MAX_UPLOAD, tipoDaImagem } from '@/lib/fotos';

const MIME = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' } as const;
const mesmaOrigem = (origem: string, host: string | null) => {
  try {
    return new URL(origem).host === host;
  } catch {
    return false; // ex.: "Origin: null"
  }
};
const erro = (status: number, mensagem: string) => Response.json({ erro: mensagem }, { status });

export async function POST(req: Request) {
  if (!(await sessao())) return erro(401, 'Sessão expirada. Entre de novo no painel.');
  // Só aceita envio vindo do próprio site.
  const origem = req.headers.get('origin');
  if (origem && !mesmaOrigem(origem, req.headers.get('host'))) return erro(403, 'Origem não permitida.');

  let arquivo: FormDataEntryValue | null;
  try {
    arquivo = (await req.formData()).get('arquivo');
  } catch {
    return erro(400, 'Envio inválido.');
  }
  if (!(arquivo instanceof File)) return erro(400, 'Nenhuma foto enviada.');
  if (arquivo.size === 0 || arquivo.size > MAX_UPLOAD) return erro(413, 'Foto grande demais (máximo de 4 MB).');

  const bytes = new Uint8Array(await arquivo.arrayBuffer());
  const tipo = tipoDaImagem(bytes);
  if (!tipo) return erro(415, 'Envie uma foto em JPG, PNG ou WebP.');

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`produtos/${randomUUID()}.${tipo}`, Buffer.from(bytes), { access: 'public', contentType: MIME[tipo] });
    return Response.json({ url: blob.url });
  }
  if (!devLiberado()) return erro(500, 'Armazenamento de fotos não configurado.');
  // Desenvolvimento, sem Blob: devolve a imagem embutida (não persiste).
  return Response.json({ url: `data:${MIME[tipo]};base64,${Buffer.from(bytes).toString('base64')}` });
}

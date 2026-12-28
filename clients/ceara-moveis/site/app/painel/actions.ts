'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { COOKIE, MAX_AGE, checkCredentials, createSession, hashIp } from '@/lib/auth/session';
import { del } from '@vercel/blob';
import { exigirSessao } from '@/lib/auth/guard';
import { JANELA_MIN, tentarLogin } from '@/lib/auth/limite';
import { devLiberado } from '@/lib/ambiente';
import { getStore } from '@/lib/store';
import { parcelaAoSalvar, validarProduto } from '@/lib/produto-form';
import { hostDoBlob, urlsDoBlob, validarFotos } from '@/lib/fotos';
import type { Foto } from '@/lib/types';


export type EstadoLogin = { erro?: string };
/** `valores`: o que foi digitado, devolvido quando há erro. `n` muda a cada envio e remonta o formulário. */
export type EstadoProduto = { erros?: Record<string, string>; ok?: boolean; valores?: Record<string, string>; n?: number };

/** Todo o site público é regerado: o produto aparece em home, categoria, ambiente, sitemap e llms.txt. */
const publicar = () => revalidatePath('/', 'layout');

/** Remove do Blob as fotos que saíram do catálogo. Falha aqui não desfaz o que já foi salvo. */
async function apagarDoBlob(fotos: Foto[]) {
  const urls = urlsDoBlob(fotos);
  if (!urls.length || !process.env.BLOB_READ_WRITE_TOKEN) return;
  try {
    await del(urls);
  } catch (e) {
    console.error('Falha ao apagar fotos do Blob', e);
  }
}

export async function entrar(_: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  const h = await headers();
  // Na Vercel, x-real-ip é definido pela plataforma e não pode ser forjado pelo cliente.
  const ip = h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const user = String(form.get('usuario') ?? '');
  const pass = String(form.get('senha') ?? '');
  const r = await tentarLogin(getStore(), hashIp(ip), () => checkCredentials(user, pass));
  if (r === 'bloqueado') return { erro: `Muitas tentativas. Aguarde ${JANELA_MIN} minutos e tente de novo.` };
  if (r === 'incorreto') return { erro: 'Usuário ou senha incorretos.' };

  (await cookies()).set(COOKIE, createSession(user.trim().toLowerCase()), {
    httpOnly: true,
    secure: !devLiberado(),
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE,
  });
  redirect('/painel');
}

export async function sair() {
  (await cookies()).delete(COOKIE);
  redirect('/painel/login');
}

export async function salvarProduto(id: string | null, _: EstadoProduto, form: FormData): Promise<EstadoProduto> {
  await exigirSessao();
  const digitado = Object.fromEntries([...form].filter((par): par is [string, string] => typeof par[1] === 'string'));
  const r = validarProduto(digitado);
  if (!r.ok) return { erros: r.erros, valores: digitado, n: Date.now() };
  const store = getStore();
  if (id) {
    const antes = await store.porId(id);
    const p = antes && (await store.atualizar(id, { ...r.dados, parcela_12x: parcelaAoSalvar(antes, r.dados) }));
    if (!p) return { erros: { nome: 'Este móvel não existe mais. Volte para a lista.' }, valores: digitado, n: Date.now() };
    publicar();
    return { ok: true, n: Date.now() };
  }
  const novo = await store.criar(r.dados);
  publicar();
  redirect(`/painel/produtos/${novo.id}?novo=1`);
}

export async function salvarFotos(id: string, fotos: unknown): Promise<{ ok: boolean; erro?: string }> {
  await exigirSessao();
  const blobHost = hostDoBlob(process.env.BLOB_READ_WRITE_TOKEN);
  // Fora de desenvolvimento, sem saber qual é o Blob da loja não se aceita foto de Blob nenhum.
  if (!blobHost && !devLiberado()) return { ok: false, erro: 'Armazenamento de fotos não configurado.' };
  const lista = validarFotos(fotos, { permitirData: devLiberado(), blobHost });
  if (!lista) return { ok: false, erro: 'Lista de fotos inválida. Recarregue a página e tente de novo.' };
  const store = getStore();
  const antes = await store.porId(id);
  const p = await store.definirFotos(id, lista);
  if (!antes || !p) return { ok: false, erro: 'Este móvel não existe mais.' };
  await apagarDoBlob(antes.fotos.filter((f) => !lista.some((n) => n.url === f.url)));
  publicar();
  return { ok: true };
}

export async function alternarAtivo(id: string, ativo: boolean) {
  await exigirSessao();
  await getStore().atualizar(id, { ativo: ativo === true });
  publicar();
  revalidatePath('/painel');
}

export async function excluirProduto(id: string) {
  await exigirSessao();
  const store = getStore();
  const p = await store.porId(id);
  if (p && (await store.excluir(id))) await apagarDoBlob(p.fotos);
  publicar();
  redirect('/painel?excluido=1');
}

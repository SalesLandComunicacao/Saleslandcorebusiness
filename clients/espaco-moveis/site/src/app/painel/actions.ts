"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { del } from "@vercel/blob";
import { COOKIE, MAX_AGE, checkCredentials, createSession, hashIp } from "@/lib/auth/session";
import { exigirSessao } from "@/lib/auth/guard";
import { JANELA_MIN, tentarLogin } from "@/lib/auth/limite";
import { devLiberado, painelLiberado } from "@/lib/ambiente";
import { getStore } from "@/lib/store";
import { validarProduto } from "@/lib/produto-form";
import { hostDoBlob, urlsDoBlob, validarFotos } from "@/lib/fotos";
import type { Product } from "@/lib/products";

export type EstadoLogin = { erro?: string };
/** `valores`: o que foi digitado, devolvido quando há erro. `n` muda a cada envio e remonta o formulário. */
export type EstadoProduto = { erros?: Record<string, string>; ok?: boolean; valores?: Record<string, string>; n?: number };

/**
 * Regera só o que mostra os móveis alterados: a página de cada um, as páginas dos móveis da mesma categoria
 * (que o exibem em "Mais em <categoria>"), as listagens, a home, o sitemap e o llms.txt.
 * Passe o móvel como estava antes e como ficou: se mudou de categoria, as duas são regeradas.
 */
async function publicar(...alterados: (Pick<Product, "slug" | "cat"> | null | undefined)[]) {
  const ps = alterados.filter((p) => !!p);
  // Primeiro o que não depende do banco: o dado já foi gravado e o site precisa refletir.
  for (const p of ps) revalidatePath(`/produtos/${p.slug}`);
  try {
    const irmaos = new Set<string>();
    for (const cat of new Set(ps.map((p) => p.cat))) {
      for (const irmao of await getStore().listar({ categoria: cat, incluirInativos: true })) irmaos.add(irmao.slug);
    }
    for (const s of irmaos) revalidatePath(`/produtos/${s}`);
  } catch (e) {
    // Sem a lista da categoria, regera todas as páginas de móvel.
    console.error("Falha ao listar a categoria para revalidar", e);
    revalidatePath("/(site)/produtos/[slug]", "page");
  }
  for (const c of ["/", "/produtos", "/sitemap.xml", "/llms.txt"]) revalidatePath(c);
  // Todas as categorias e ambientes: os atalhos mostram a contagem de cada categoria.
  revalidatePath("/(site)/moveis/[categoria]", "page");
  revalidatePath("/(site)/ambientes/[ambiente]", "page");
}

/** Remove do Blob as fotos que saíram do catálogo. Falha aqui não desfaz o que já foi salvo. */
async function apagarDoBlob(fotos: string[]) {
  const urls = urlsDoBlob(fotos);
  if (!urls.length || !process.env.BLOB_READ_WRITE_TOKEN) return;
  try {
    await del(urls);
  } catch (e) {
    console.error("Falha ao apagar fotos do Blob", e);
  }
}

export async function entrar(_: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  // A prévia grava no banco de produção mas não atualiza o cache do site oficial: o painel só abre nela com liberação explícita.
  if (!painelLiberado()) return { erro: "O painel funciona só no site oficial." };
  const h = await headers();
  // Na Vercel, x-real-ip é definido pela plataforma e não pode ser forjado pelo cliente.
  const ip = h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const user = String(form.get("usuario") ?? "");
  const pass = String(form.get("senha") ?? "");
  const r = await tentarLogin(getStore(), hashIp(ip), () => checkCredentials(user, pass));
  if (r === "bloqueado") return { erro: `Muitas tentativas. Aguarde ${JANELA_MIN} minutos e tente de novo.` };
  if (r === "incorreto") return { erro: "Usuário ou senha incorretos." };

  (await cookies()).set(COOKIE, createSession(user.trim().toLowerCase()), {
    httpOnly: true,
    secure: !devLiberado(),
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
  redirect("/painel");
}

export async function sair() {
  (await cookies()).delete(COOKIE);
  redirect("/painel/login");
}

export async function salvarProduto(id: string | null, _: EstadoProduto, form: FormData): Promise<EstadoProduto> {
  await exigirSessao();
  const digitado = Object.fromEntries([...form].filter((par): par is [string, string] => typeof par[1] === "string"));
  const r = validarProduto(digitado);
  if (!r.ok) return { erros: r.erros, valores: digitado, n: Date.now() };
  const store = getStore();
  let novo: Product;
  try {
    if (id) {
      const antes = await store.porId(id);
      const p = antes && (await store.atualizar(id, r.dados));
      if (!p) return { erros: { name: "Este móvel não existe mais. Volte para a lista." }, valores: digitado, n: Date.now() };
      await publicar(antes, p);
      return { ok: true, n: Date.now() };
    }
    novo = await store.criar(r.dados);
    await publicar(novo);
  } catch (e) {
    // Banco fora do ar ou sem resposta: o que foi digitado volta para o formulário.
    console.error("Falha ao salvar o móvel", e);
    return { erros: { geral: "Não foi possível salvar agora. Tente de novo em instantes." }, valores: digitado, n: Date.now() };
  }
  redirect(`/painel/produtos/${novo.id}?novo=1`);
}

/** `base`: a lista que a tela tinha ao abrir. Se o banco já mudou (outra aba ou aparelho), nada é gravado nem apagado. */
export async function salvarFotos(id: string, fotos: unknown, base: unknown): Promise<{ ok: boolean; erro?: string }> {
  await exigirSessao();
  const blobHost = hostDoBlob(process.env.BLOB_READ_WRITE_TOKEN);
  // Fora de desenvolvimento, sem saber qual é o Blob da loja não se aceita foto de Blob nenhum.
  if (!blobHost && !devLiberado()) return { ok: false, erro: "Armazenamento de fotos não configurado." };
  const lista = validarFotos(fotos, { permitirData: devLiberado(), blobHost });
  if (!lista) return { ok: false, erro: "Lista de fotos inválida. Recarregue a página e tente de novo." };
  const store = getStore();
  const antes = await store.porId(id);
  if (!antes) return { ok: false, erro: "Este móvel não existe mais." };
  const mudou = { ok: false, erro: "As fotos deste móvel foram alteradas em outra tela. Recarregue a página e refaça a mudança." };
  if (!Array.isArray(base) || JSON.stringify(base) !== JSON.stringify(antes.images)) return mudou;
  // A troca só acontece se as fotos gravadas ainda forem as que esta tela viu; só então algo é apagado do Blob.
  const p = await store.definirFotos(id, lista, antes.images);
  if (!p) return mudou;
  await apagarDoBlob(antes.images.filter((f) => !lista.includes(f)));
  await publicar(p);
  return { ok: true };
}

export async function alternarAtivo(id: string, ativo: boolean) {
  await exigirSessao();
  await publicar(await getStore().atualizar(id, { ativo: ativo === true }));
}

export async function excluirProduto(id: string) {
  await exigirSessao();
  const store = getStore();
  const p = await store.porId(id);
  if (p && (await store.excluir(id))) await apagarDoBlob(p.images);
  await publicar(p);
  redirect("/painel?excluido=1");
}

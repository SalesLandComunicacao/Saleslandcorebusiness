import type { MetadataRoute } from 'next';
import { SITE } from '@/content/site';
import { AMBIENTES, CATEGORIAS } from '@/content/categorias';
import { ARTIGOS } from '@/content/blog';
import { listarProdutos } from '@/lib/dados';

export const revalidate = 3600;

// Data da última revisão do conteúdo fixo (páginas institucionais).
const CONTEUDO = '2026-12-28';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const produtos = await listarProdutos();
  const maisRecente = (lista: { atualizado_em: string }[]) =>
    lista.reduce((m, p) => (p.atualizado_em > m ? p.atualizado_em : m), `${CONTEUDO}T00:00:00.000Z`);
  const u = (path: string, lastModified: string, priority: number) => ({ url: `${SITE.url}${path}`, lastModified, priority });

  return [
    u('/', maisRecente(produtos), 1),
    ...AMBIENTES.map((a) => u(`/ambientes/${a.slug}`, maisRecente(produtos.filter((p) => CATEGORIAS.some((c) => c.ambiente === a.slug && c.slug === p.categoria))), 0.8)),
    ...CATEGORIAS.map((c) => u(`/moveis/${c.slug}`, maisRecente(produtos.filter((p) => p.categoria === c.slug)), 0.8)),
    ...produtos.map((p) => u(`/movel/${p.slug}`, p.atualizado_em, 0.7)),
    ...['/loja', '/entrega-e-montagem', '/formas-de-pagamento', '/duvidas', '/blog'].map((p) => u(p, CONTEUDO, 0.6)),
    ...ARTIGOS.map((a) => u(`/blog/${a.slug}`, a.data, 0.6)),
    ...['/politica-de-privacidade', '/termos-de-uso'].map((p) => u(p, CONTEUDO, 0.2)),
  ];
}

import type { MetadataRoute } from "next";
import { AMBIENTES, CATEGORIAS, SITE_URL, catSlug } from "@/lib/products";
import { listarProdutos } from "@/lib/dados";
import { ultimaAlteracao } from "@/lib/catalogo";

export const revalidate = 3600;

/** Só páginas públicas com conteúdo. A data é a da última alteração real dos produtos, não a do deploy. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const produtos = await listarProdutos();
  const geral = ultimaAlteracao(produtos);
  const daCategoria = (c: string) => produtos.filter((p) => p.cat === c);
  return [
    { url: SITE_URL, lastModified: geral, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/produtos`, lastModified: geral, changeFrequency: "weekly", priority: 0.9 },
    ...AMBIENTES.map((a) => ({ a, ps: produtos.filter((p) => a.categorias.includes(p.cat)) }))
      .filter((x) => x.ps.length)
      .map((x) => ({ url: `${SITE_URL}/ambientes/${x.a.slug}`, lastModified: ultimaAlteracao(x.ps), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...CATEGORIAS.map((c) => ({ c, ps: daCategoria(c) }))
      .filter((x) => x.ps.length)
      .map((x) => ({ url: `${SITE_URL}/moveis/${catSlug(x.c)}`, lastModified: ultimaAlteracao(x.ps), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...produtos.map((p) => ({ url: `${SITE_URL}/produtos/${p.slug}`, lastModified: new Date(p.atualizadoEm), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}

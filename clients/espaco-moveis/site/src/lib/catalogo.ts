import { CATEGORIAS, type Product } from "@/lib/products";

/** Quantos móveis há em cada categoria. */
export function contar(produtos: Product[]): Record<string, number> {
  const c: Record<string, number> = Object.fromEntries(CATEGORIAS.map((k) => [k, 0]));
  for (const p of produtos) c[p.cat] = (c[p.cat] ?? 0) + 1;
  return c;
}

/** Data da alteração mais recente (para o sitemap). */
export function ultimaAlteracao(produtos: Product[]): Date | undefined {
  if (!produtos.length) return undefined;
  return new Date(Math.max(...produtos.map((p) => Date.parse(p.atualizadoEm))));
}

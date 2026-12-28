import { getStore } from '@/lib/store';
import type { Produto } from '@/lib/types';

/** Leituras públicas: só produtos ativos. */
export const listarProdutos = (categoria?: string): Promise<Produto[]> => getStore().listar({ categoria });
export const produtoPorSlug = (slug: string): Promise<Produto | null> => getStore().porSlug(slug);

export async function produtosPorSlugs(slugs: string[]): Promise<Produto[]> {
  const todos = await listarProdutos();
  return slugs.map((s) => todos.find((p) => p.slug === s)).filter((p): p is Produto => !!p);
}

import { cache } from "react";
import { getStore } from "@/lib/store";
import type { Product } from "@/lib/products";

/** Leituras públicas: só produtos ativos. `cache` evita repetir a consulta dentro da mesma página. */
export const listarProdutos = cache((): Promise<Product[]> => getStore().listar());
/** Outros móveis da mesma categoria, para a página do móvel. */
export const relacionados = cache(async (cat: string, slug: string, n = 4): Promise<Product[]> =>
  (await getStore().listar({ categoria: cat, limite: n + 1 })).filter((p) => p.slug !== slug).slice(0, n));
export const produtoPorSlug = cache((slug: string): Promise<Product | null> => getStore().porSlug(slug));

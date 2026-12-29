import { cache } from "react";
import { getStore } from "@/lib/store";
import type { Product } from "@/lib/products";

/** Leituras públicas: só produtos ativos. `cache` evita repetir a consulta dentro da mesma página. */
export const listarProdutos = cache((): Promise<Product[]> => getStore().listar());
export const produtoPorSlug = cache((slug: string): Promise<Product | null> => getStore().porSlug(slug));

import type { Product, ProdutoDados } from "@/lib/products";

export type Filtro = { categoria?: string; incluirInativos?: boolean; limite?: number };

export interface Store {
  kind: "memory" | "postgres";
  listar(f?: Filtro): Promise<Product[]>;
  porSlug(slug: string, op?: { incluirInativos?: boolean }): Promise<Product | null>;
  /** Só ativos, para conferir o pedido guardado no navegador. */
  porSlugs(slugs: string[]): Promise<Product[]>;
  porId(id: string): Promise<Product | null>;
  criar(d: ProdutoDados): Promise<Product>;
  atualizar(id: string, d: Partial<ProdutoDados>): Promise<Product | null>;
  /** Troca as fotos só se as gravadas ainda forem `base` (quando informada). Devolve null se o móvel não existe ou se mudou. */
  definirFotos(id: string, fotos: string[], base?: string[]): Promise<Product | null>;
  excluir(id: string): Promise<boolean>;
  recordLoginAttempt(ipHash: string, ok: boolean): Promise<void>;
  countRecentFailures(ipHash: string, windowMin: number): Promise<number>;
  limparFalhas(ipHash: string): Promise<void>;
}

import type { Product, ProdutoDados } from "@/lib/products";

export type Filtro = { categoria?: string; incluirInativos?: boolean };

export interface Store {
  kind: "memory" | "postgres";
  listar(f?: Filtro): Promise<Product[]>;
  porSlug(slug: string, op?: { incluirInativos?: boolean }): Promise<Product | null>;
  porId(id: string): Promise<Product | null>;
  criar(d: ProdutoDados): Promise<Product>;
  atualizar(id: string, d: Partial<ProdutoDados>): Promise<Product | null>;
  definirFotos(id: string, fotos: string[]): Promise<Product | null>;
  excluir(id: string): Promise<boolean>;
  recordLoginAttempt(ipHash: string, ok: boolean): Promise<void>;
  countRecentFailures(ipHash: string, windowMin: number): Promise<number>;
  limparFalhas(ipHash: string): Promise<void>;
}

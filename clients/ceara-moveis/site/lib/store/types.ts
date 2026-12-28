import type { Foto, Produto, ProdutoDados } from '@/lib/types';

export type Filtro = { categoria?: string; incluirInativos?: boolean };

export interface Store {
  kind: 'memory' | 'postgres';
  listar(f?: Filtro): Promise<Produto[]>;
  porSlug(slug: string, op?: { incluirInativos?: boolean }): Promise<Produto | null>;
  porId(id: string): Promise<Produto | null>;
  criar(d: ProdutoDados): Promise<Produto>;
  atualizar(id: string, d: Partial<ProdutoDados>): Promise<Produto | null>;
  definirFotos(id: string, fotos: Foto[]): Promise<Produto | null>;
  excluir(id: string): Promise<boolean>;
  recordLoginAttempt(ipHash: string, ok: boolean): Promise<void>;
  countRecentFailures(ipHash: string, windowMin: number): Promise<number>;
  limparFalhas(ipHash: string): Promise<void>;
}

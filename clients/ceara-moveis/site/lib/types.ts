export type Foto = { url: string; alt?: string };

export type Produto = {
  id: string;
  slug: string;
  nome: string;
  categoria: string; // slug da categoria
  descricao: string;
  altura_cm: number | null;
  largura_cm: number | null;
  profundidade_cm: number | null;
  material: string | null;
  observacao: string | null;
  preco: number;
  parcela_12x: number | null;
  preco_oferta: number | null;
  fotos: Foto[];
  ativo: boolean;
  destaque: boolean;
  ordem: number;
  atualizado_em: string;
};

/** Campos que o painel edita. Slug, fotos e datas têm caminho próprio. */
export type ProdutoDados = Pick<
  Produto,
  | 'nome' | 'categoria' | 'descricao' | 'altura_cm' | 'largura_cm' | 'profundidade_cm'
  | 'material' | 'observacao' | 'preco' | 'parcela_12x' | 'preco_oferta' | 'ativo' | 'destaque'
>;

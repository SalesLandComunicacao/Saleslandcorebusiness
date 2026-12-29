export type Dims = Partial<Record<"largura" | "altura" | "profundidade" | "comprimento", string>>;

export type Product = {
  id: string;
  /** Endereço da página. Criado uma vez; renomear o móvel não muda. */
  slug: string;
  cat: string;
  name: string;
  /** Cores e opções. */
  variants: string[];
  /** Endereços das fotos, na ordem de exibição: /produtos/arquivo.webp (catálogo inicial) ou Vercel Blob. */
  images: string[];
  avista: number;
  /** Total no cartão de crédito. */
  total: number;
  /** Número de parcelas. */
  n: number;
  /** Valor da parcela: total ÷ n. */
  parcel: number;
  dims: Dims;
  info: string[];
  ativo: boolean;
  destaque: boolean;
  ordem: number;
  atualizadoEm: string;
};

/** Campos que o painel edita. Slug, fotos, ordem e datas têm caminho próprio. */
export type ProdutoDados = Pick<Product, "name" | "cat" | "variants" | "avista" | "total" | "n" | "dims" | "info" | "ativo" | "destaque">;

/** O que cartões, catálogo e carrinho precisam. É o que viaja para o navegador. */
export type ProdutoResumo = Pick<Product, "id" | "slug" | "cat" | "name" | "avista" | "n" | "parcel"> & { image: string; cores: number; /** Nome, categoria e cores, sem acento, para a busca do catálogo. */ busca: string };

/** Quantos "mais pedidos" cabem na página inicial. */
export const MAX_DESTAQUES = 8;

export const SEM_FOTO = "/brand/sem-foto.svg";

export function parcela(total: number, n: number) {
  return Math.round((total / n) * 100) / 100;
}

export function resumo(p: Product): ProdutoResumo {
  return { id: p.id, slug: p.slug, cat: p.cat, name: p.name, avista: p.avista, n: p.n, parcel: p.parcel, image: imagem(p), cores: p.variants.length, busca: slugify(`${p.name} ${p.cat} ${p.variants.join(" ")}`) };
}

export type Ambiente = {
  slug: string;
  nome: string;
  descricao: string;
  categorias: string[];
};

export const AMBIENTES: Ambiente[] = [
  {
    slug: "quarto",
    nome: "Quarto",
    descricao: "Guarda-roupas, camas box, colchões, cômodas e penteadeiras.",
    categorias: [
      "Guarda-roupas",
      "Cama Box Casal",
      "Cama Box Solteiro",
      "Colchão Casal",
      "Colchão Solteiro",
      "Cômodas",
      "Cabeceiras",
      "Cama de Madeira Casal",
      "Cama de Madeira Solteiro",
      "Mesa de Cabeceira",
      "Penteadeiras",
    ],
  },
  {
    slug: "sala",
    nome: "Sala",
    descricao: "Sofás, racks, painéis, homes, aparadores e mesas de centro.",
    categorias: ["Sofás", "Racks, Homes e Painéis", "Aparadores e Buffets", "Mesa de Centro e Apoio"],
  },
  {
    slug: "cozinha",
    nome: "Cozinha e Jantar",
    descricao: "Cozinhas completas, armários, balcões e mesas com cadeiras.",
    categorias: ["Cozinhas", "Mesa de Jantar"],
  },
  {
    slug: "escritorio",
    nome: "Home Office",
    descricao: "Escrivaninhas, mesas gamer, estantes e armários.",
    categorias: ["Home Office", "Multiusos"],
  },
  {
    slug: "infantil",
    nome: "Infantil",
    descricao: "Berços, mini camas, cômodas e armários para o quarto do bebê.",
    categorias: ["Linha Infantil"],
  },
];

/** Todas as categorias, na ordem dos ambientes. */
export const CATEGORIAS: string[] = AMBIENTES.flatMap((a) => a.categorias);

export function slugify(s: string) {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function catSlug(cat: string) {
  return slugify(cat);
}

export function catFromSlug(slug: string) {
  return CATEGORIAS.find((c) => catSlug(c) === slug) ?? null;
}

export function ambienteDaCategoria(cat: string) {
  return AMBIENTES.find((a) => a.categorias.includes(cat)) ?? null;
}

export function ambientePorSlug(slug: string) {
  return AMBIENTES.find((a) => a.slug === slug) ?? null;
}

export const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function preco(v: number) {
  return brl.format(v);
}

const ACESSORIO = /travesseiro|saia |protetor|opcionais|acess[oó]rio|capa |kit higiene|lençol/i;

/** Menor preço à vista entre os móveis, sem contar acessórios (travesseiro, protetor, saia de box…). 0 se a lista é vazia. */
export function aPartirDe(ps: Pick<Product, "name" | "avista">[]) {
  const moveis = ps.filter((p) => !ACESSORIO.test(p.name));
  const base = moveis.length ? moveis : ps;
  return base.length ? Math.min(...base.map((p) => p.avista)) : 0;
}

export function imagem(p: Pick<Product, "images">, i = 0) {
  return p.images[i] ?? p.images[0] ?? SEM_FOTO;
}

export const WHATSAPP = "5585920058385";
export const WHATSAPP_HUMANO = "(85) 92005-8385";
export const INSTAGRAM = "https://instagram.com/espacomoveisloja";
export const SITE_URL = "https://lojaespacomoveis.com.br";
export const SITE_URL_HUMANO = SITE_URL;

export function linkWhats(msg: string) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
}

export function mensagemProduto(p: Pick<Product, "name" | "avista" | "n" | "parcel" | "slug">, variante?: string) {
  const v = variante ? ` (${variante})` : "";
  return (
    `Olá, Espaço Móveis! Vi no site e quero este móvel:\n\n` +
    `• ${p.name}${v}\n` +
    `  ${preco(p.avista)} à vista ou ${p.n}x de ${preco(p.parcel)}\n` +
    `  ${SITE_URL_HUMANO}/produtos/${p.slug}\n\n` +
    `Pode me atender?`
  );
}

export function mensagemGenerica(assunto?: string) {
  return assunto
    ? `Olá, Espaço Móveis! Vim pelo site. ${assunto}`
    : "Olá, Espaço Móveis! Vim pelo site e quero ver um móvel com vocês.";
}

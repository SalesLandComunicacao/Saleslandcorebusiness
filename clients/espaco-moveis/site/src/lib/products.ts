import data from "@/data/products.json";

export type Product = {
  id: string;
  slug: string;
  cat: string;
  section: string | null;
  name: string;
  variants: string[];
  images: string[];
  avista: number;
  parcel: number;
  total: number;
  n: number;
  dims: Partial<Record<"largura" | "altura" | "profundidade" | "comprimento", string>>;
  info: string[];
};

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

export const PRODUCTS: Product[] = data as Product[];

export const CATEGORIAS: string[] = AMBIENTES.flatMap((a) => a.categorias).filter((c) =>
  PRODUCTS.some((p) => p.cat === c),
);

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

export function produtosPorCategoria(cat: string) {
  return PRODUCTS.filter((p) => p.cat === cat);
}

export function produto(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug) ?? null;
}

export function contagem(cat: string) {
  return PRODUCTS.filter((p) => p.cat === cat).length;
}

export const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function preco(v: number) {
  return brl.format(v);
}

export function menorPreco(cat: string) {
  const ps = produtosPorCategoria(cat);
  return ps.length ? Math.min(...ps.map((p) => p.avista)) : 0;
}

export function imagem(p: Product, i = 0) {
  return `/produtos/${p.images[i] ?? p.images[0]}`;
}

export const WHATSAPP = "5585920058385";
export const WHATSAPP_HUMANO = "(85) 92005-8385";
export const INSTAGRAM = "https://instagram.com/espacomoveisloja";
export const SITE_URL = "https://xn--meuespao-y0a.com.br"; // meuespaço.com.br em punycode (canonical, sitemap)
export const SITE_URL_HUMANO = "https://meuespaço.com.br";

export function linkWhats(msg: string) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
}

export function mensagemProduto(p: Product, variante?: string) {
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

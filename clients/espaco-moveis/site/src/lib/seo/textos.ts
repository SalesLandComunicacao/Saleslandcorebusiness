import { preco, type Ambiente, type Product } from "@/lib/products";

const menor = (ps: Product[]) => Math.min(...ps.map((p) => p.avista));
const CONDICOES = "Entrega em Fortaleza e Região Metropolitana e pagamento só na entrega.";

/** Título de busca de cada ambiente. */
export const TITULO_AMBIENTE: Record<string, string> = {
  quarto: "Móveis para quarto",
  sala: "Móveis para sala",
  cozinha: "Móveis para cozinha e sala de jantar",
  escritorio: "Móveis para home office",
  infantil: "Móveis infantis e para quarto de bebê",
};

export const tituloAmbiente = (a: Ambiente) => TITULO_AMBIENTE[a.slug] ?? `Móveis: ${a.nome}`;

/** Descrições montadas só com o que está no catálogo: quantidade e menor preço. */
export function descricaoCategoria(cat: string, ps: Product[]) {
  if (!ps.length) return `${cat} na Espaço Móveis. ${CONDICOES}`;
  const qtd = ps.length === 1 ? "1 modelo" : `${ps.length} modelos`;
  return `${cat} em Fortaleza: ${qtd} a partir de ${preco(menor(ps))} à vista ou em até 12x no cartão. ${CONDICOES}`;
}

export function descricaoAmbiente(a: Ambiente, ps: Product[]) {
  if (!ps.length) return `${a.descricao} ${CONDICOES}`;
  return `${a.descricao} ${ps.length} móveis a partir de ${preco(menor(ps))} à vista ou em até 12x no cartão. ${CONDICOES}`;
}

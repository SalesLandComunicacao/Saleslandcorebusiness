import { CATEGORIAS, type Dims, type ProdutoDados } from "@/lib/products";

export type Entrada = Record<string, unknown>;
export type Resultado = { ok: true; dados: ProdutoDados } | { ok: false; erros: Record<string, string> };

export const LIMITES = { name: 120, linha: 400, cor: 60, medida: 30, cores: 12, info: 20, parcelas: 24 };
export const MEDIDAS = ["largura", "altura", "profundidade", "comprimento"] as const;

/** "1.599,90" → 1599.9. Vírgula é sempre o separador decimal; "1.599" é mil quinhentos e noventa e nove. */
export function lerNumero(v: unknown): number | null {
  if (v == null) return null;
  const cru = String(v).replace(/R\$/gi, "").replace(/\s/g, "");
  if (!/^-?[\d.]*(,\d+)?$/.test(cru) || !/\d/.test(cru)) return null;
  let s = cru;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

// Textareas chegam com CRLF.
const texto = (v: unknown) => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim() : "");
const umaLinha = (s: string) => s.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
const marcado = (v: unknown) => v === "on" || v === "true" || v === true || v === "1";
const centavos = (n: number | null) => (n == null ? null : Math.round(n * 100) / 100);

/** Valida o formulário do painel. Não confia em nada que vem do navegador. */
export function validarProduto(e: Entrada): Resultado {
  const erros: Record<string, string> = {};

  // Uma linha só: o nome entra no llms.txt e na mensagem do WhatsApp.
  const name = umaLinha(texto(e.name));
  if (!name) erros.name = "Informe o nome do móvel.";
  else if (name.length > LIMITES.name) erros.name = `O nome pode ter até ${LIMITES.name} letras.`;

  const cat = texto(e.cat);
  if (!CATEGORIAS.includes(cat)) erros.cat = "Escolha uma categoria.";

  const avista = centavos(lerNumero(e.avista));
  if (avista == null || avista <= 0 || avista > 1_000_000) erros.avista = "Informe o preço à vista, maior que zero.";

  let total = avista;
  if (texto(e.total)) {
    total = centavos(lerNumero(e.total));
    if (total == null || total <= 0 || total > 1_000_000) erros.total = "Valor inválido.";
    else if (avista != null && total < avista) erros.total = "O total no cartão não pode ser menor que o preço à vista.";
  }

  let n = 12;
  if (texto(e.n)) {
    const lido = lerNumero(e.n);
    if (lido == null || !Number.isInteger(lido) || lido < 1 || lido > LIMITES.parcelas) erros.n = `Parcelas: um número de 1 a ${LIMITES.parcelas}.`;
    else n = lido;
  }

  const lista = (campo: "variants" | "info", maxItens: number, maxLetras: number, nomeItem: string) => {
    const linhas = [...new Set(texto(e[campo]).split("\n").map(umaLinha).filter(Boolean))];
    if (linhas.length > maxItens) erros[campo] = `No máximo ${maxItens} linhas.`;
    else if (linhas.some((l) => l.length > maxLetras)) erros[campo] = `Cada ${nomeItem} pode ter até ${maxLetras} letras.`;
    return linhas;
  };
  const variants = lista("variants", LIMITES.cores, LIMITES.cor, "cor");
  const info = lista("info", LIMITES.info, LIMITES.linha, "linha");

  const dims: Dims = {};
  for (const m of MEDIDAS) {
    const v = umaLinha(texto(e[m]));
    if (!v) continue;
    if (v.length > LIMITES.medida) erros[m] = "Medida longa demais.";
    // "90" é centímetro; "1,60" pode ser metro (é como o catálogo escreve), então a unidade tem de vir junto.
    else if (/^\d+[.,]\d+$/.test(v)) erros[m] = "Informe a unidade: 1,60 m ou 160 cm.";
    else dims[m] = /^\d+$/.test(v) ? `${v} cm` : v;
  }

  if (Object.keys(erros).length) return { ok: false, erros };
  return { ok: true, dados: { name, cat, variants, avista: avista!, total: total!, n, dims, info, ativo: marcado(e.ativo), destaque: marcado(e.destaque) } };
}

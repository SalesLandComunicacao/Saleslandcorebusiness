const fmt = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const brl = (v: number) => `R$ ${fmt.format(v)}`;

/** Menor preço do móvel: o preço à vista (coluna preco_oferta), quando existe e é menor que o preço normal. */
export function precoVigente(p: { preco: number; preco_oferta: number | null }): number {
  return p.preco_oferta != null && p.preco_oferta > 0 && p.preco_oferta < p.preco ? p.preco_oferta : p.preco;
}

/** Parcela em 12x: a informada pela loja; se vazia, preço ÷ 12 truncado nos centavos (como no catálogo). */
export function parcela12(p: { preco: number; parcela_12x: number | null }): number {
  if (p.parcela_12x != null && p.parcela_12x > 0) return p.parcela_12x;
  return Math.floor((p.preco / 12) * 100 + 1e-6) / 100;
}

/** Lê "1.049,00", "62,41", "749", "749.5" ou "R$ 2.399,90". */
export function lerNumero(v: unknown): number | null {
  if (v == null) return null;
  const cru = String(v).replace(/R\$/gi, '').replace(/\s/g, '');
  // Só dígitos, ponto e vírgula; vírgula é sempre o separador decimal ("2,399.90" e "1e3" são recusados).
  if (!/^-?[\d.]*(,\d+)?$/.test(cru) || !/\d/.test(cru)) return null;
  let s = cru;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  // Sem vírgula, "1.599" é mil quinhentos e noventa e nove, não 1,599.
  else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** 188 → "188 cm"; 1.5 → "1,5 cm" */
export const cm = (v: number) => `${String(v).replace('.', ',')} cm`;

type ComPreco = { preco: number; preco_oferta: number | null; parcela_12x: number | null };
export const temAVista = (p: { preco: number; preco_oferta: number | null }) => precoVigente(p) < p.preco;

/** "R$ 2.399,00 à vista ou 12x de R$ 224,91 sem juros". A parcela é sempre sobre o preço normal. */
export const textoPreco = (p: ComPreco) => `${brl(precoVigente(p))}${temAVista(p) ? ' à vista' : ''} ou 12x de ${brl(parcela12(p))} sem juros`;

/** "203 cm de altura, 203 cm de largura e 47 cm de profundidade" */
export function textoMedidas(p: { altura_cm: number | null; largura_cm: number | null; profundidade_cm: number | null }): string {
  const partes = [
    p.altura_cm != null && `${cm(p.altura_cm)} de altura`,
    p.largura_cm != null && `${cm(p.largura_cm)} de largura`,
    p.profundidade_cm != null && `${cm(p.profundidade_cm)} de profundidade`,
  ].filter(Boolean) as string[];
  return partes.length > 1 ? `${partes.slice(0, -1).join(', ')} e ${partes.at(-1)}` : (partes[0] ?? '');
}

/** Material em uma linha só (o catálogo às vezes traz uma lista em tópicos). */
export const materialSimples = (m: string | null) => (m && !m.includes('\n') && !m.trim().startsWith('-') ? m.trim() : null);

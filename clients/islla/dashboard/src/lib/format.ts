const nf0 = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const brl0 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const brl2 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2 });
const dec1 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const VAZIO = "—";

export const inteiro = (n: number) => nf0.format(n);
export const reais = (n: number | null) => (n === null ? VAZIO : brl0.format(n));
export const reaisCentavos = (n: number | null) => (n === null ? VAZIO : brl2.format(n));
export const pct = (n: number | null) => (n === null ? VAZIO : `${dec1.format(n * 100)}%`);
export const vezes = (n: number | null) => (n === null ? VAZIO : `${dec1.format(n)}x`);
export const sinalPct = (n: number | null) =>
  n === null ? null : `${n > 0 ? "+" : n < 0 ? "−" : ""}${dec1.format(Math.abs(n) * 100)}%`;
export const dataBR = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
export const reaisCompacto = (n: number | null) =>
  n === null ? VAZIO : n >= 1000 ? `R$ ${dec1.format(n / 1000)} mil` : brl0.format(n);

// Geometria do funil em espiral: uma hélice cônica projetada em 2D.
// Cada etapa ocupa um número ímpar de meias-voltas, então os nós alternam
// esquerda/direita e a espiral se adapta sozinha à quantidade de etapas.

export type ConfigEspiral = {
  cx: number;
  topo: number;
  altura: number;
  raioTopo: number;
  raioBase: number;
  /** Quanto a elipse é achatada (0 = linha, 1 = círculo). */
  achatamento: number;
};

export type NoEspiral = { x: number; y: number; lado: "esquerda" | "direita"; raio: number };
/** Meia-volta da fita. `passagem` é o índice da etapa de destino (1 = da etapa 1 para a 2). */
export type Trecho = { d: string; frente: boolean; passagem: number; t: number };

/** Meias-voltas entre dois nós. Precisa ser ímpar para os nós alternarem de lado. */
export const MEIAS_VOLTAS_POR_ETAPA = 3;
const PASSOS_POR_TRECHO = 20;

function ponto(angulo: number, anguloTotal: number, c: ConfigEspiral) {
  const t = anguloTotal === 0 ? 0 : angulo / anguloTotal;
  const raio = c.raioTopo + (c.raioBase - c.raioTopo) * t;
  return {
    // ângulo 0 começa na extrema esquerda; a frente (sin > 0) fica na parte de baixo da elipse
    x: c.cx - raio * Math.cos(angulo),
    y: c.topo + c.altura * t + raio * c.achatamento * Math.sin(angulo),
    raio,
  };
}

const anguloTotal = (n: number) => Math.max(n - 1, 0) * MEIAS_VOLTAS_POR_ETAPA * Math.PI;

export function nosDaEspiral(n: number, c: ConfigEspiral): NoEspiral[] {
  const total = anguloTotal(n);
  return Array.from({ length: n }, (_, i) => {
    const p = ponto(i * MEIAS_VOLTAS_POR_ETAPA * Math.PI, total, c);
    return { x: p.x, y: p.y, raio: p.raio, lado: i % 2 === 0 ? "esquerda" : "direita" };
  });
}

/** Uma entrada por meia-volta. As de frente são desenhadas por cima das de fundo. */
export function trechosDaEspiral(n: number, c: ConfigEspiral): Trecho[] {
  const total = anguloTotal(n);
  const qtd = Math.max(n - 1, 0) * MEIAS_VOLTAS_POR_ETAPA;
  return Array.from({ length: qtd }, (_, i) => {
    const pts = Array.from({ length: PASSOS_POR_TRECHO + 1 }, (_, k) => ponto((i + k / PASSOS_POR_TRECHO) * Math.PI, total, c));
    const d = pts.map((p, k) => `${k === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
    return { d, frente: i % 2 === 0, passagem: Math.floor(i / MEIAS_VOLTAS_POR_ETAPA) + 1, t: qtd <= 1 ? 0 : i / (qtd - 1) };
  });
}

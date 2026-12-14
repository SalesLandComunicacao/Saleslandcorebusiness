import { describe, expect, it } from "vitest";
import { MEIAS_VOLTAS_POR_ETAPA, nosDaEspiral, trechosDaEspiral } from "./spiral";

const cfg = { cx: 400, topo: 60, altura: 480, raioTopo: 200, raioBase: 24, achatamento: 0.26 };

describe("espiral", () => {
  it("posiciona um nó por etapa, descendo e alternando os lados", () => {
    const nos = nosDaEspiral(9, cfg);
    expect(nos).toHaveLength(9);
    for (let i = 1; i < nos.length; i++) {
      expect(nos[i].y).toBeGreaterThan(nos[i - 1].y);
      expect(nos[i].lado).not.toBe(nos[i - 1].lado);
      expect(Math.abs(nos[i].x - cfg.cx)).toBeLessThan(Math.abs(nos[i - 1].x - cfg.cx));
    }
    expect(nos[0].lado).toBe("esquerda");
    expect(nos[0].x).toBeCloseTo(cfg.cx - cfg.raioTopo);
  });
  it("adapta-se à quantidade de etapas", () => {
    expect(nosDaEspiral(4, cfg)).toHaveLength(4);
    expect(nosDaEspiral(1, cfg)).toHaveLength(1);
  });
  it("usa um número ímpar de meias-voltas por etapa", () => {
    expect(MEIAS_VOLTAS_POR_ETAPA % 2).toBe(1);
  });
  it("gera meias-voltas alternando frente e fundo, cada uma com um path válido", () => {
    const trechos = trechosDaEspiral(9, cfg);
    expect(trechos.length).toBe(8 * MEIAS_VOLTAS_POR_ETAPA);
    expect(trechos[0].passagem).toBe(1);
    expect(trechos[trechos.length - 1].passagem).toBe(8);
    expect(trechosDaEspiral(1, cfg)).toEqual([]);
    for (let i = 0; i < trechos.length; i++) {
      expect(trechos[i].d.startsWith("M")).toBe(true);
      expect(trechos[i].d).not.toContain("NaN");
      if (i > 0) expect(trechos[i].frente).not.toBe(trechos[i - 1].frente);
    }
  });
});

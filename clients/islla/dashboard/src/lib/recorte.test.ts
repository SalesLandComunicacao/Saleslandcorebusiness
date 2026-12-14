import { describe, expect, it } from "vitest";
import { dadosDoPeriodo } from "./mock";
import { recortarPorPapel } from "./recorte";

describe("recortarPorPapel", () => {
  const d = dadosDoPeriodo("30d");
  it("admin recebe tudo", () => {
    expect(recortarPorPapel(d, "admin")).toBe(d);
  });
  it("atendimento não recebe nenhum valor em dinheiro, mas mantém as contagens", () => {
    const r = recortarPorPapel(d, "atendimento");
    const texto = JSON.stringify(r);
    for (const l of [...r.linhas, ...r.linhasAnteriores]) expect([l.investimento, l.receitaProtocolos, l.consultasPagas, l.orcamentoAberto]).toEqual([0, 0, 0, 0]);
    expect(r.followup.every((f) => f.receita === 0)).toBe(true);
    expect(r.procedimentos.every((p) => p.receita === 0)).toBe(true);
    expect(r.cursos.porCurso.every((c) => c.receita === 0)).toBe(true);
    expect(r.retencao?.ltvMedio).toBeNull();
    expect(r.receitaMensal).toEqual([]);
    expect(r.custosFixos).toEqual([]);
    expect(r.metas.cplq).toBe(0);
    expect(recortarPorPapel({ ...d, avisos: ["Meta não conectada"] }, "atendimento").avisos).toEqual([]);
    expect(texto).not.toContain(String(d.retencao?.ltvMedio));
    expect(r.linhas.map((l) => l.leads)).toEqual(d.linhas.map((l) => l.leads));
  });
});

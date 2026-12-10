import { describe, expect, it } from "vitest";
import { receita, somar } from "./metrics";
import { dadosDoPeriodo } from "./mock";
import { PERIODOS } from "./periodos";

describe("dadosDoPeriodo (contrato completo)", () => {
  it.each(PERIODOS.map((p) => p.chave))("%s: listas auxiliares batem com as linhas", (chave) => {
    const d = dadosDoPeriodo(chave);
    const t = somar(d.linhas);
    expect(d.procedimentos.reduce((s, p) => s + p.fechados, 0)).toBe(t.protocolos);
    expect(d.procedimentos.reduce((s, p) => s + p.receita, 0)).toBe(t.receitaProtocolos);
    expect(d.queixas.reduce((s, q) => s + q.leads, 0)).toBe(t.leads);
    expect(d.atendimento.agendadosPorOutros).toBeLessThanOrEqual(t.agendados);
    for (const f of d.followup) expect(f.fecharam).toBeLessThanOrEqual(f.voltaram);
    const funil = d.cursos.funil.map((e) => e.qtd);
    expect([...funil].sort((a, b) => b - a)).toEqual(funil);
    expect(d.cursos.cicloMedioDias === null).toBe(funil[funil.length - 1] === 0);
  });

  it.each(PERIODOS.map((p) => p.chave))("%s: início, fim e dias são coerentes", (chave) => {
    const d = dadosDoPeriodo(chave);
    const corridos = (Date.parse(d.fim) - Date.parse(d.inicio)) / 86_400_000 + 1;
    expect(corridos).toBe(d.dias);
  });

  // Artifício da demonstração: com dado real o gráfico é por data de fechamento e os cards, por coorte.
  it("na demonstração, o gráfico de 12 meses bate com os cards de mês passado, do anterior e deste mês", () => {
    const meses = dadosDoPeriodo("30d").receitaMensal;
    expect(meses).toHaveLength(12);
    const mesPassado = dadosDoPeriodo("mesPassado");
    expect(meses[10].valor).toBe(receita(somar(mesPassado.linhas)));
    expect(meses[9].valor).toBe(receita(somar(mesPassado.linhasAnteriores)));
    expect(meses[11].valor).toBe(receita(somar(dadosDoPeriodo("mes").linhas)));
  });
});

import { describe, expect, it } from "vitest";
import {
  carteiraDeRenovacao,
  cpl,
  cplq,
  dividir,
  faixaRenovacao,
  gargalo,
  metricasCampanha,
  montarFunil,
  noShow,
  receita,
  roas,
  custosDoPeriodo,
  roi,
  showUp,
  somar,
  statusMeta,
  ticketMedio,
  variacao,
} from "./metrics";
import { cursosDoPeriodo, distribuir, escalarLinha, followupDoPeriodo, LINHAS_BASE, linhasDoPeriodo, pacientesDoPeriodo, FATORES, receita12Meses } from "./mock";
import { PERIODOS } from "./periodos";
import { podeVer } from "./permissoes";
import type { LinhaOrigem } from "./types";

const linha = (p: Partial<LinhaOrigem>): LinhaOrigem => ({
  id: "x",
  nome: "x",
  canal: "pago",
  investimento: 0,
  leads: 0,
  atendimentoIA: 0,
  qualificados: 0,
  negociacao: 0,
  agendados: 0,
  confirmados: 0,
  compareceram: 0,
  faltas: 0,
  orcados: 0,
  protocolos: 0,
  receitaProtocolos: 0,
  consultasPagas: 0,
  orcamentoAberto: 0,
  ...p,
});

describe("dividir", () => {
  it("devolve null quando o denominador é zero", () => {
    expect(dividir(10, 0)).toBeNull();
    expect(dividir(10, 4)).toBe(2.5);
  });
});

describe("indicadores", () => {
  const pago = [linha({ investimento: 300, leads: 60, qualificados: 20, receitaProtocolos: 1000, consultasPagas: 2 })];
  const org = [linha({ canal: "organico", leads: 40, qualificados: 10, receitaProtocolos: 500 })];

  it("receita soma protocolos e consultas pagas não abatidas (R$ 250)", () => {
    expect(receita(somar(pago))).toBe(1500);
  });
  it("CPLQ usa só o pago", () => {
    expect(cplq([...pago, ...org])).toBe(15);
  });
  it("CPLQ é null sem linha paga e também com investimento mas nenhum qualificado", () => {
    expect(cplq(org)).toBeNull();
    expect(cplq([linha({ investimento: 100, leads: 5 })])).toBeNull();
  });
  it("CPL, ticket médio e show-up", () => {
    expect(cpl([...pago, ...org])).toBe(5);
    expect(ticketMedio(linha({ protocolos: 4, receitaProtocolos: 6000 }))).toBe(1500);
    expect(ticketMedio(linha({}))).toBeNull();
    expect(showUp(linha({ faltas: 2, compareceram: 8 }))).toBe(0.8);
  });
  it("metricasCampanha usa as mesmas fórmulas dos cards", () => {
    const m = metricasCampanha(somar(pago));
    expect(m.cplq).toBe(cplq(pago));
    expect(m.roas).toBe(roas(pago));
    expect(m.receita).toBe(1500);
  });
  it("ROAS = receita do pago ÷ investimento", () => {
    expect(roas([...pago, ...org])).toBe(5);
    expect(roas(org)).toBeNull();
  });
  it("ROI soma os custos fixos ao investimento e usa a receita total", () => {
    expect(roi([...pago, ...org], 700)).toBe(2);
  });
  it("no-show = faltas ÷ (faltas + compareceram); null sem agendamento passado", () => {
    expect(noShow(linha({ faltas: 2, compareceram: 8 }))).toBe(0.2);
    expect(noShow(linha({}))).toBeNull();
  });
});

describe("dados de demonstração", () => {
  const pago = LINHAS_BASE.filter((l) => l.canal === "pago");
  const org = LINHAS_BASE.filter((l) => l.canal === "organico");
  const total = somar(LINHAS_BASE);

  it("toda linha é paga ou orgânica, e os totais de referência são os esperados", () => {
    expect(pago.length + org.length).toBe(LINHAS_BASE.length);
    expect(total.leads).toBe(1106);
    expect(somar(pago).qualificados).toBe(392);
    expect(total.protocolos).toBe(12);
  });
  it("orgânico não tem investimento", () => {
    expect(somar(org).investimento).toBe(0);
  });
  it("cada linha respeita a ordem do funil", () => {
    for (const l of LINHAS_BASE) {
      const ordem = [l.leads, l.atendimentoIA, l.qualificados, l.negociacao, l.agendados, l.confirmados, l.compareceram, l.orcados, l.protocolos];
      for (let i = 1; i < ordem.length; i++) expect(ordem[i]).toBeLessThanOrEqual(ordem[i - 1]);
      expect(l.faltas + l.compareceram).toBeLessThanOrEqual(l.agendados);
    }
  });
});

describe("funil", () => {
  const t = somar(LINHAS_BASE);
  const nos = montarFunil(t);

  it("tem os 9 nós na ordem aprovada", () => {
    expect(nos.map((n) => n.rotulo)).toEqual([
      "Leads captados",
      "Atendimento I.A",
      "Qualificados",
      "Negociação de consulta",
      "Agendados",
      "Confirmados",
      "Compareceram",
      "Orçados",
      "Protocolos fechados",
    ]);
  });
  it("mostra valor em R$ só em Orçados e Protocolos", () => {
    expect(nos.filter((n) => n.valor !== null).map((n) => n.rotulo)).toEqual(["Orçados", "Protocolos fechados"]);
  });
  it("taxa é a passagem a partir do nó anterior", () => {
    expect(nos[0].taxa).toBeNull();
    expect(nos[1].taxa).toBeCloseTo(t.atendimentoIA / t.leads);
  });
});

describe("gargalo", () => {
  it("aponta a menor passagem com base de pelo menos 20", () => {
    const nos = montarFunil(somar([linha({ leads: 100, atendimentoIA: 80, qualificados: 60, negociacao: 50, agendados: 20, confirmados: 18, compareceram: 15, orcados: 8, protocolos: 1 })]));
    const g = gargalo(nos);
    // Orçados → Protocolos (1/8) tem base 8 e fica fora; Negociação → Agendados (20/50) é a menor válida.
    expect(g?.de).toBe("Negociação de consulta");
    expect(g?.para).toBe("Agendados");
    expect(g?.taxa).toBeCloseTo(0.4);
  });
  it("ignora a passagem ruim sem base e aponta a pior entre as que têm base", () => {
    // Orçados → Protocolos (1/19) é a pior, mas a base é 19. Compareceram → Orçados (19/40) tem base e é o gargalo.
    const nos = montarFunil(somar([linha({ leads: 100, atendimentoIA: 95, qualificados: 70, negociacao: 60, agendados: 50, confirmados: 45, compareceram: 40, orcados: 19, protocolos: 1 })]));
    expect(gargalo(nos)?.para).toBe("Orçados");
  });
  it("não aponta gargalo quando toda passagem com base está no limite de 70% ou acima", () => {
    const nos = montarFunil(somar([linha({ leads: 100, atendimentoIA: 95, qualificados: 70, negociacao: 60, agendados: 50, confirmados: 45, compareceram: 40, orcados: 30, protocolos: 21 })]));
    // a menor passagem é exatamente 70% (Orçados → Protocolos, 21/30)
    expect(Math.min(...nos.slice(1).map((n) => n.taxa ?? 1))).toBeCloseTo(0.7);
    expect(gargalo(nos)).toBeNull();
  });
  it("devolve null quando nenhuma passagem tem base suficiente", () => {
    expect(gargalo(montarFunil(somar([linha({ leads: 10, atendimentoIA: 5 })])))).toBeNull();
  });
});

describe("statusMeta do CPLQ", () => {
  it("classifica em ok, limite (até 10% acima) e acima", () => {
    expect(statusMeta(8, 10)).toBe("ok");
    expect(statusMeta(10, 10)).toBe("ok");
    expect(statusMeta(10.25, 10)).toBe("limite");
    expect(statusMeta(11, 10)).toBe("limite");
    expect(statusMeta(11.01, 10)).toBe("acima");
    expect(statusMeta(null, 10)).toBeNull();
    expect(statusMeta(8, 0)).toBeNull(); // meta apagada = sem meta, e não "acima"
  });
});

describe("variacao", () => {
  it("compara com o período anterior", () => {
    expect(variacao(114, 100)).toBeCloseTo(0.14);
    expect(variacao(98, 100)).toBeCloseTo(-0.02);
  });
  it("é null quando falta base", () => {
    expect(variacao(10, 0)).toBeNull();
    expect(variacao(null, 5)).toBeNull();
  });
});

describe("faixaRenovacao", () => {
  const hoje = "2026-12-09";
  it("Botox vence em 120 dias", () => {
    expect(faixaRenovacao({ contatoId: "1", nome: "a", procedimento: "Toxina", ciclo: "Botox 120d", data: "2026-08-21" }, hoje)).toBe("30"); // vence 19/12
    expect(faixaRenovacao({ contatoId: "1", nome: "a", procedimento: "Toxina", ciclo: "Botox 120d", data: "2026-09-25" }, hoje)).toBe("60"); // vence 23/01
    expect(faixaRenovacao({ contatoId: "1", nome: "a", procedimento: "Toxina", ciclo: "Botox 120d", data: "2026-10-30" }, hoje)).toBe("90"); // vence 27/02
  });
  it("marca vencidos e ignora o que está além de 90 dias", () => {
    expect(faixaRenovacao({ contatoId: "1", nome: "a", procedimento: "Toxina", ciclo: "Botox 120d", data: "2026-07-01" }, hoje)).toBe("vencido");
    expect(faixaRenovacao({ contatoId: "1", nome: "a", procedimento: "Full Face", ciclo: "Preenchimento/Full Face 180d", data: "2026-11-30" }, hoje)).toBeNull();
  });
  it("vencimento exatamente hoje cai na faixa de 30 dias", () => {
    expect(faixaRenovacao({ contatoId: "1", nome: "a", procedimento: "Toxina", ciclo: "Botox 120d", data: "2026-08-11" }, hoje)).toBe("30");
  });
});

describe("permissões", () => {
  it("admin vê tudo", () => {
    expect(podeVer("admin", "receita")).toBe(true);
    expect(podeVer("admin", "abaFinanceiro")).toBe(true);
  });
  it("atendimento não vê dado financeiro", () => {
    for (const r of ["receita", "roas", "cplq", "abaFinanceiro", "pipeline", "campanhas"] as const) {
      expect(podeVer("atendimento", r)).toBe(false);
    }
  });
});

describe("escalarLinha", () => {
  it("preserva a ordem do funil em qualquer fator", () => {
    for (const f of Object.values(FATORES).flatMap((p) => [p.fator, p.fatorAnterior])) {
      for (const base of LINHAS_BASE) {
        const l = escalarLinha(base, f);
        const ordem = [l.leads, l.atendimentoIA, l.qualificados, l.negociacao, l.agendados, l.confirmados, l.compareceram, l.orcados, l.protocolos];
        for (let i = 1; i < ordem.length; i++) expect(ordem[i]).toBeLessThanOrEqual(ordem[i - 1]);
        expect(l.faltas + l.compareceram).toBeLessThanOrEqual(l.agendados);
        if (l.protocolos === 0) expect(l.receitaProtocolos).toBe(0);
        if (l.orcados - l.protocolos <= 0) expect(l.orcamentoAberto).toBe(0);
      }
    }
  });
  it("fator 1 devolve os mesmos números", () => {
    for (const l of LINHAS_BASE) expect(escalarLinha(l, 1)).toEqual(l);
  });
});

describe("listas auxiliares por período", () => {
  const fatores = Object.values(FATORES).map((p) => p.fator);
  it("aba Pacientes soma exatamente os totais dos cards, em todos os períodos", () => {
    for (const p of PERIODOS) {
      const t = somar(linhasDoPeriodo(p.chave).atual);
      const d = pacientesDoPeriodo(t);
      const soma = (ns: number[]) => ns.reduce((s, n) => s + n, 0);
      expect(soma(d.procedimentos.map((x) => x.fechados))).toBe(t.protocolos);
      expect(soma(d.procedimentos.map((x) => x.receita))).toBe(t.receitaProtocolos);
      expect(soma(d.queixas.map((x) => x.fechados))).toBe(t.protocolos);
      expect(soma(d.queixas.map((x) => x.leads))).toBe(t.leads);
      expect(soma(d.primeiraVez.map((x) => x.fechados))).toBe(t.protocolos);
      expect(soma(d.primeiraVez.map((x) => x.leads))).toBe(t.leads);
      for (const x of d.procedimentos) if (x.fechados === 0) expect(x.receita).toBe(0);
    }
  });
  it("follow-up sem fechamento não tem receita, inclusive nos fatores fracionários do filtro de canal", () => {
    for (const f of [...fatores, 0.009, 0.06, 0.27, 0.73, 2.1]) {
      for (const e of followupDoPeriodo(f)) {
        expect(e.fecharam).toBeLessThanOrEqual(e.voltaram);
        if (e.fecharam === 0) expect(e.receita).toBe(0);
      }
    }
  });
  it("cursos: funil decrescente; matrículas e origens somam os extremos do funil", () => {
    for (const f of [...fatores, 0.009, 0.06, 0.73]) {
      const c = cursosDoPeriodo(f);
      for (let i = 1; i < c.funil.length; i++) expect(c.funil[i].qtd).toBeLessThanOrEqual(c.funil[i - 1].qtd);
      expect(c.porCurso.reduce((s, x) => s + x.matriculas, 0)).toBe(c.funil[c.funil.length - 1].qtd);
      expect(c.origens.reduce((s, x) => s + x.leads, 0)).toBe(c.funil[0].qtd);
      for (const x of c.porCurso) if (x.matriculas === 0) expect(x.receita).toBe(0);
    }
  });
  it("gráfico de 12 meses bate com os cards de Mês passado e Este mês", () => {
    const meses = receita12Meses();
    expect(meses).toHaveLength(12);
    // valores de referência dos cards "Mês passado" e "Este mês" (todos os canais)
    expect(meses[10]).toEqual({ mes: "Nov", valor: 31520 });
    expect(meses[11]).toEqual({ mes: "Dez", valor: 10750 });
  });
});

describe("carteiraDeRenovacao", () => {
  it("filtra o que está fora da janela e ordena do mais urgente", () => {
    const c = carteiraDeRenovacao(
      [
        { contatoId: "1", nome: "longe", procedimento: "Full Face", ciclo: "Preenchimento/Full Face 180d", data: "2026-11-30" },
        { contatoId: "2", nome: "em10", procedimento: "Toxina", ciclo: "Botox 120d", data: "2026-08-21" },
        { contatoId: "3", nome: "vencido", procedimento: "Toxina", ciclo: "Botox 120d", data: "2026-07-01" },
      ],
      "2026-12-09",
    );
    expect(c.map((p) => p.nome)).toEqual(["vencido", "em10"]);
    expect(c[0].faixa).toBe("vencido");
    expect(c[1].dias).toBe(10);
  });
});

describe("distribuir", () => {
  it("reparte um total inteiro pelos pesos sem perder unidades", () => {
    expect(distribuir(4, [3, 1])).toEqual([3, 1]);
    expect(distribuir(1, [3, 1])).toEqual([1, 0]);
    expect(distribuir(0, [3, 1])).toEqual([0, 0]);
    expect(distribuir(10, [1, 1, 1]).reduce((s, n) => s + n, 0)).toBe(10);
  });
  it("devolve zeros quando não há peso", () => {
    expect(distribuir(5, [0, 0])).toEqual([0, 0]);
  });
});

describe("custosDoPeriodo", () => {
  it("mês inteiro vale exatamente o custo mensal, tenha 28, 30 ou 31 dias", () => {
    expect(custosDoPeriodo(2600, "2026-11-01", "2026-11-30")).toBe(2600);
    expect(custosDoPeriodo(2600, "2026-10-01", "2026-10-31")).toBe(2600);
    expect(custosDoPeriodo(2600, "2026-02-01", "2026-02-28")).toBe(2600);
  });
  it("período parcial entra na proporção dos dias do mês", () => {
    expect(custosDoPeriodo(3100, "2026-12-01", "2026-12-09")).toBe(900);
    expect(custosDoPeriodo(3100, "2026-12-09", "2026-12-09")).toBe(100);
    expect(custosDoPeriodo(0, "2026-12-01", "2026-12-09")).toBe(0);
  });
  it("período que cruza meses soma a parte de cada um", () => {
    // 21 dias de novembro (21/30) + 9 de dezembro (9/31)
    expect(custosDoPeriodo(3000, "2026-11-10", "2026-12-09")).toBe(2970.97);
    // trimestre fechado
    expect(custosDoPeriodo(1000, "2026-10-01", "2026-12-31")).toBe(3000);
  });
});

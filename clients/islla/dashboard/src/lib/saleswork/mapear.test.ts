import { describe, expect, it } from "vitest";
import { somar } from "../metrics";
import type { Intervalo } from "../periodos";
import { analisar, cursosDoIntervalo, followupDoIntervalo, lerEstrutura, linhasDoIntervalo, posvendaSemOrigem, protocolosSemValor, tendenciaDeLeads } from "./mapear";
import type { SwEvento, SwOportunidade, SwPipeline } from "./tipos";

const etapas = (prefixo: string, nomes: string[]) => nomes.map((nome, posicao) => ({ id: `${prefixo}${posicao}`, nome, posicao }));
const PIPELINES: SwPipeline[] = [
  { id: "A", nome: "Atendimento", etapas: etapas("a", ["Recepção", "Atendimento I.A", "Qualificado", "Negociação de consulta", "Agendado", "Confirmado", "Compareceu"]) },
  { id: "F", nome: "Follow-up", etapas: etapas("f", ["D0.1", "D0.2", "D3 ligação", "D7 vídeo", "D15", "Reciclo"]) },
  { id: "P", nome: "Pós-venda", etapas: etapas("p", ["Paciente", "Protocolo fechado", "Botox 120d"]) },
  { id: "C", nome: "Cursos", etapas: etapas("c", ["Interesse", "Material enviado", "Negociação", "Matriculada"]) },
  { id: "B", nome: "BLOQUEADOS(colaboradores)", etapas: etapas("b", ["Operadores"]) },
];
const NOV: Intervalo = { inicio: "2026-11-01", fim: "2026-11-30", dias: 30 };
const PAGO = { rotulo: "Meta Ads · Vídeo", pago: true, anuncioId: "ad1", campanhaId: "camp1", campanhaNome: "Full Face" };
const ORGANICO = { rotulo: "Instagram", pago: false };

const op = (id: string, pipelineId: string, etapaId: string, extra: Partial<SwOportunidade> = {}): SwOportunidade => ({
  id, nome: id, status: "open", valor: 0, pipelineId, etapaId, contatoId: `contato-${id}`, criadaEm: "2026-11-10T15:00:00.000Z", etapaMudouEm: null, origem: ORGANICO, ...extra,
});
const ev = (oportunidadeId: string, pipelineId: string, etapaId: string, etapaAnteriorId: string | null, ocorreuEm = "2026-11-12T15:00:00.000Z"): SwEvento => ({
  oportunidadeId, pipelineId, etapaId, etapaAnteriorId, mudouEtapa: true, ocorreuEm,
});

describe("lerEstrutura", () => {
  it("acha os 4 pipelines sem depender de acento ou maiúscula", () => {
    const e = lerEstrutura(PIPELINES.map((p) => ({ ...p, nome: p.nome.toUpperCase() })));
    expect(e.avisos).toEqual([]);
    expect(e.posvenda?.id).toBe("P");
  });
  it("avisa quando falta pipeline ou o Atendimento não tem 7 etapas", () => {
    const e = lerEstrutura([{ id: "A", nome: "Atendimento", etapas: etapas("a", ["Recepção", "Agendado"]) }]);
    expect(e.avisos).toHaveLength(4);
  });
});

describe("linhasDoIntervalo (funil por coorte)", () => {
  const oportunidades = [
    op("parado", "A", "a0", { origem: PAGO }),
    op("agendado", "A", "a4", { origem: PAGO }),
    // voltou para o follow-up depois de ter sido qualificado: vale a etapa mais avançada do histórico
    op("esfriou", "F", "f2"),
    // compareceu e recebeu orçamento numa oportunidade nova de pós-venda, ainda aberta
    op("orcado", "A", "a6", { contatoId: "c-orcado" }),
    op("orcado-pv", "P", "p0", { contatoId: "c-orcado", valor: 3000, criadaEm: "2026-11-20T15:00:00.000Z" }),
    // a mesma oportunidade foi movida do Atendimento para o Pós-venda e fechou
    op("fechou", "P", "p1", { valor: 4500, origem: PAGO }),
    // paciente antigo, só pós-venda: não é lead do período
    op("antigo", "P", "p1", { valor: 900 }),
    // aluna: fora do funil de pacientes
    op("aluna", "C", "c1"),
    // colaborador bloqueado: ignorado
    op("bloqueado", "B", "b0"),
    // lead de outubro: fora do intervalo
    op("outubro", "A", "a2", { criadaEm: "2026-10-15T15:00:00.000Z" }),
  ];
  const historico = [ev("esfriou", "F", "f0", "a2"), ev("fechou", "P", "p0", "a6"), ev("fechou", "P", "p1", "p0")];
  const analise = analisar(PIPELINES, oportunidades, historico);
  const linhas = linhasDoIntervalo(analise, NOV, [{ campanhaId: "camp1", campanhaNome: "Full Face", investimento: 500 }, { campanhaId: "camp2", campanhaNome: "Sem leads", investimento: 120.5 }]);
  const t = somar(linhas);

  it("conta só os leads de pacientes criados no intervalo", () => {
    expect(t.leads).toBe(5);
  });
  it("cada etapa conta quem chegou a ela ou a uma posterior", () => {
    expect([t.atendimentoIA, t.qualificados, t.negociacao, t.agendados, t.confirmados, t.compareceram]).toEqual([4, 4, 3, 3, 2, 2]);
  });
  it("orçamento e fechamento vêm do pós-venda do mesmo contato", () => {
    expect([t.orcados, t.protocolos, t.receitaProtocolos, t.orcamentoAberto]).toEqual([2, 1, 4500, 3000]);
  });
  it("agrupa o pago por campanha, com o investimento da Meta, e o orgânico por origem", () => {
    expect(linhas.map((l) => [l.id, l.canal, l.leads, l.investimento])).toEqual([
      ["campanha:camp1", "pago", 3, 500],
      ["campanha:camp2", "pago", 0, 120.5],
      ["origem:Instagram", "organico", 2, 0],
    ]);
  });
  it("faltas e consultas pagas não vêm da API: ficam zeradas", () => {
    expect([t.faltas, t.consultasPagas]).toEqual([0, 0]);
  });
  it("tendência tem um ponto por dia e soma os leads", () => {
    const pontos = tendenciaDeLeads(analise, NOV);
    expect(pontos).toHaveLength(30);
    expect(pontos[9]).toBe(5);
    expect(pontos.reduce((s, n) => s + n, 0)).toBe(5);
  });
});

describe("casos de borda da coorte", () => {
  const linhasDe = (oportunidades: SwOportunidade[], historico: SwEvento[] = []) => somar(linhasDoIntervalo(analisar(PIPELINES, oportunidades, historico), NOV, []));

  it("no Pós-venda sem valor ainda não é orçado: compareceu, mas o orçamento não foi lançado", () => {
    const t = linhasDe([op("veio", "A", "a6", { contatoId: "c" }), op("veio-pv", "P", "p0", { contatoId: "c", valor: null, criadaEm: "2026-11-11T15:00:00.000Z" })]);
    expect([t.leads, t.compareceram, t.orcados, t.orcamentoAberto]).toEqual([1, 1, 0, 0]);
  });
  it("protocolo fechado sem valor conta como protocolo e é sinalizado", () => {
    const a = analisar(PIPELINES, [op("fechou", "P", "p1", { valor: null })], [ev("fechou", "P", "p0", "a6")]);
    const t = somar(linhasDoIntervalo(a, NOV, []));
    expect([t.protocolos, t.receitaProtocolos]).toEqual([1, 0]);
    expect(protocolosSemValor(a, NOV)).toBe(1);
  });
  it("orçamento perdido que foi para o Follow-up não vira lead novo e continua do lead original", () => {
    const t = linhasDe(
      [op("lead", "A", "a6", { contatoId: "c" }), op("pv", "F", "f5", { contatoId: "c", valor: 2000, status: "lost", criadaEm: "2026-11-12T15:00:00.000Z" })],
      [ev("pv", "F", "f5", "p0")],
    );
    expect([t.leads, t.orcados, t.orcamentoAberto]).toEqual([1, 1, 0]);
  });
  it("aluna perdida que foi para o Follow-up continua fora do funil de pacientes e dentro do de Cursos", () => {
    const oportunidades = [op("aluna", "F", "f5", { status: "lost" })];
    const historico = [ev("aluna", "C", "c1", "a0"), ev("aluna", "F", "f5", "c1")];
    const a = analisar(PIPELINES, oportunidades, historico);
    expect(somar(linhasDoIntervalo(a, NOV, [])).leads).toBe(0);
    expect(cursosDoIntervalo(a, oportunidades, NOV).funil.map((e) => e.qtd)).toEqual([1, 1, 0, 0]);
  });
  it("orçamento perdido que volta do Reciclo para o Atendimento continua sendo do lead de origem", () => {
    const oportunidades = [op("lead", "A", "a6", { contatoId: "c" }), op("pv", "A", "a2", { contatoId: "c", valor: 3000, criadaEm: "2026-11-12T15:00:00.000Z" })];
    const historico = [ev("pv", "F", "f5", "p0", "2026-11-14T15:00:00.000Z"), ev("pv", "A", "a2", "f5", "2026-11-20T15:00:00.000Z")];
    const a = analisar(PIPELINES, oportunidades, historico);
    const t = somar(linhasDoIntervalo(a, NOV, []));
    expect([t.leads, t.compareceram, t.orcados]).toEqual([1, 1, 1]);
    expect(followupDoIntervalo(a, historico, NOV)[5]).toMatchObject({ etapa: "Reciclo", voltaram: 1 });
  });
  it("pós-venda sem lead de origem fica fora do funil e é contado à parte", () => {
    const a = analisar(PIPELINES, [op("antigo", "P", "p1", { valor: 900 }), op("sem-valor", "P", "p0", { valor: null })], []);
    expect(somar(linhasDoIntervalo(a, NOV, [])).leads).toBe(0);
    expect(posvendaSemOrigem(a, NOV)).toEqual({ qtd: 1, valor: 900 });
  });
  it("mesma oportunidade movida para o Pós-venda, com histórico: é lead e a receita entra", () => {
    const t = linhasDe([op("movida", "P", "p1", { valor: 5000, status: "won" })], [ev("movida", "P", "p0", "a6")]);
    expect([t.leads, t.protocolos, t.receitaProtocolos]).toEqual([1, 1, 5000]);
  });
  it("follow-up não conta protocolo fechado antes da volta", () => {
    const oportunidades = [op("l", "A", "a2", { contatoId: "c", criadaEm: "2026-09-01T15:00:00.000Z" }), op("pv", "P", "p1", { contatoId: "c", valor: 5000, status: "won", criadaEm: "2026-09-10T15:00:00.000Z", etapaMudouEm: "2026-09-10T16:00:00.000Z" })];
    const historico = [ev("l", "F", "f5", "a6", "2026-10-01T15:00:00.000Z"), ev("l", "A", "a2", "f5", "2026-11-13T15:00:00.000Z")];
    const a = analisar(PIPELINES, oportunidades, historico);
    expect(followupDoIntervalo(a, historico, NOV)[5]).toMatchObject({ voltaram: 1, fecharam: 0, receita: 0 });
  });
  it("duas oportunidades nascidas no Pós-venda do mesmo contato dão um lead só, em qualquer ordem", () => {
    const x = op("x", "A", "a2", { contatoId: "c", criadaEm: "2026-11-05T15:00:00.000Z" });
    const y = op("y", "A", "a2", { contatoId: "c", criadaEm: "2026-11-15T15:00:00.000Z" });
    const historico = [ev("x", "A", "a2", "p0", "2026-11-06T15:00:00.000Z"), ev("y", "A", "a2", "p0", "2026-11-16T15:00:00.000Z")];
    for (const ordem of [[x, y], [y, x]]) expect(analisar(PIPELINES, ordem, historico).leads.map((l) => l.op.id)).toEqual(["x"]);
  });
  it("contato de curso que volta do Follow-up não conta como recuperado", () => {
    const historico = [ev("aluna", "F", "f5", "c0", "2026-11-11T15:00:00.000Z"), ev("aluna", "A", "a2", "f5", "2026-11-13T15:00:00.000Z")];
    const a = analisar(PIPELINES, [op("aluna", "A", "a2")], historico);
    expect(followupDoIntervalo(a, historico, NOV).reduce((n, e) => n + e.voltaram, 0)).toBe(0);
  });
  it("quem volta duas vezes no intervalo não perde o fechamento feito depois da primeira volta", () => {
    const oportunidades = [
      op("l", "A", "a6", { contatoId: "c", criadaEm: "2026-10-01T15:00:00.000Z" }),
      op("pv1", "P", "p1", { contatoId: "c", valor: 5000, status: "won", criadaEm: "2026-11-04T15:00:00.000Z", etapaMudouEm: "2026-11-05T15:00:00.000Z" }),
      op("pv2", "A", "a2", { contatoId: "c", valor: 0, criadaEm: "2026-11-08T15:00:00.000Z" }),
    ];
    const historico = [
      ev("l", "A", "a2", "f2", "2026-11-02T15:00:00.000Z"),
      ev("pv2", "F", "f5", "p0", "2026-11-10T15:00:00.000Z"),
      ev("pv2", "A", "a2", "f5", "2026-11-20T15:00:00.000Z"),
    ];
    const a = analisar(PIPELINES, oportunidades, historico);
    expect(followupDoIntervalo(a, historico, NOV, oportunidades)[5]).toMatchObject({ etapa: "Reciclo", voltaram: 1, fecharam: 1, receita: 5000 });
  });
  it("oportunidade hoje em Cursos, sem evento de entrada, não conta como recuperada", () => {
    const oportunidades = [op("aluna", "C", "c0")];
    const historico = [ev("aluna", "A", "a2", "f5", "2026-11-13T15:00:00.000Z")];
    const a = analisar(PIPELINES, oportunidades, historico);
    expect(followupDoIntervalo(a, historico, NOV, oportunidades).reduce((n, e) => n + e.voltaram, 0)).toBe(0);
  });
  it("compara datas pelo instante, não pelo texto", () => {
    const t = linhasDe([op("lead", "A", "a6", { contatoId: "c", criadaEm: "2026-11-10T15:00:00Z" }), op("pv", "P", "p1", { contatoId: "c", valor: 1000, criadaEm: "2026-11-10T15:00:00.000Z" })]);
    expect(t.protocolos).toBe(1);
  });
});

describe("followupDoIntervalo", () => {
  it("quem volta duas vezes no intervalo conta uma vez, na última etapa de onde voltou", () => {
    const oportunidades = [op("vaivem", "A", "a2")];
    const historico = [ev("vaivem", "A", "a2", "f2", "2026-11-20T15:00:00.000Z"), ev("vaivem", "A", "a2", "f0", "2026-11-12T15:00:00.000Z")];
    const fu = followupDoIntervalo(analisar(PIPELINES, oportunidades, historico), historico, NOV);
    expect(fu.map((f) => f.voltaram)).toEqual([0, 0, 1, 0, 0, 0]);
  });
  it("conta quem saiu de uma etapa do follow-up e voltou ao Atendimento no intervalo", () => {
    const oportunidades = [op("voltou", "P", "p1", { valor: 2000 }), op("voltou2", "A", "a2")];
    const historico = [
      ev("voltou", "F", "f0", "a1", "2026-11-11T15:00:00.000Z"),
      ev("voltou", "A", "a2", "f0", "2026-11-12T15:00:00.000Z"),
      ev("voltou", "P", "p1", "a6", "2026-11-20T15:00:00.000Z"),
      ev("voltou2", "A", "a2", "f2", "2026-11-13T15:00:00.000Z"),
      ev("voltou2", "A", "a2", "f2", "2026-12-13T15:00:00.000Z"),
    ];
    const fu = followupDoIntervalo(analisar(PIPELINES, oportunidades, historico), historico, NOV);
    expect(fu.map((f) => f.etapa)).toEqual(["D0.1", "D0.2", "D3 ligação", "D7 vídeo", "D15", "Reciclo"]);
    expect(fu[0]).toEqual({ etapa: "D0.1", voltaram: 1, fecharam: 1, receita: 2000 });
    expect(fu[2]).toEqual({ etapa: "D3 ligação", voltaram: 1, fecharam: 0, receita: 0 });
  });
});

describe("cursosDoIntervalo", () => {
  it("monta o funil por coorte, as origens e o ciclo até a matrícula", () => {
    const oportunidades = [
      op("c1", "C", "c0"),
      op("c2", "C", "c2", { origem: { rotulo: "Indicação", pago: false } }),
      op("c3", "C", "c3", { valor: 6000, criadaEm: "2026-11-01T15:00:00.000Z" }),
      op("paciente", "A", "a0"),
    ];
    const historico = [ev("c3", "C", "c3", "c2", "2026-11-21T15:00:00.000Z")];
    const c = cursosDoIntervalo(analisar(PIPELINES, oportunidades, historico), oportunidades, NOV);
    expect(c.funil.map((e) => e.qtd)).toEqual([3, 2, 2, 1]);
    expect(c.porCurso).toEqual([{ curso: "Todos os cursos", matriculas: 1, receita: 6000 }]);
    expect(c.origens).toEqual([{ origem: "Instagram", leads: 2 }, { origem: "Indicação", leads: 1 }]);
    expect(c.cicloMedioDias).toBe(20);
  });
  it("sem matrícula, não há ciclo médio", () => {
    const oportunidades = [op("c1", "C", "c0")];
    expect(cursosDoIntervalo(analisar(PIPELINES, oportunidades, []), oportunidades, NOV).cicloMedioDias).toBeNull();
  });
});

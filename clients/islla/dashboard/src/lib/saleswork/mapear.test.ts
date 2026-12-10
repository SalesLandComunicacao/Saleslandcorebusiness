import { describe, expect, it } from "vitest";
import { somar } from "../metrics";
import type { Intervalo } from "../periodos";
import { analisar, cursosDoIntervalo, followupDoIntervalo, lerEstrutura, linhasDoIntervalo, tendenciaDeLeads } from "./mapear";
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

describe("followupDoIntervalo", () => {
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

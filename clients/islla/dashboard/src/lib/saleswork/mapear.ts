// Converte as respostas da API de dados do SalesWork no contrato das telas (`DadosDashboard`).
// Funções puras: toda a rede fica em `servidor/dados.ts`.
//
// Convenções do CRM das quais este arquivo depende:
// - Pipelines chamados Atendimento, Follow-up, Pós-venda e Cursos (acentos e maiúsculas não importam).
// - Atendimento com 7 etapas na ordem Recepção → … → Compareceu; Pós-venda com Paciente na 1ª posição
//   e Protocolo fechado na 2ª (as seguintes são ciclos de renovação); Cursos com Matriculada por último.
// - Lead = oportunidade que está ou já esteve no Atendimento (ou está no Follow-up). Quem está no
//   pipeline Cursos conta só na aba Cursos.
// - O orçamento e o fechamento ficam na oportunidade de Pós-venda do mesmo contato (a mesma
//   oportunidade movida, ou uma nova criada depois do lead). O valor dela é o orçamento/venda.

import { diaLocal, somarDias, type Intervalo } from "../periodos";
import type { CursosResumo, FollowupEtapa, LinhaOrigem } from "../types";
import type { SwEvento, SwMetaLinha, SwOportunidade, SwPipeline } from "./tipos";

const normalizar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

type Trilho = { id: string; etapas: { id: string; nome: string }[]; indice: Map<string, number> };

function trilho(pipelines: SwPipeline[], nome: string): Trilho | null {
  const p = pipelines.find((x) => normalizar(x.nome) === normalizar(nome));
  if (!p) return null;
  const etapas = [...p.etapas].sort((a, b) => a.posicao - b.posicao);
  return { id: p.id, etapas, indice: new Map(etapas.map((e, i) => [e.id, i])) };
}

export type Estrutura = { atendimento: Trilho | null; followup: Trilho | null; posvenda: Trilho | null; cursos: Trilho | null; avisos: string[] };

export function lerEstrutura(pipelines: SwPipeline[]): Estrutura {
  const e = { atendimento: trilho(pipelines, "Atendimento"), followup: trilho(pipelines, "Follow-up"), posvenda: trilho(pipelines, "Pós-venda"), cursos: trilho(pipelines, "Cursos") };
  const avisos: string[] = [];
  for (const [nome, t] of [["Atendimento", e.atendimento], ["Follow-up", e.followup], ["Pós-venda", e.posvenda], ["Cursos", e.cursos]] as const) {
    if (!t) avisos.push(`Pipeline "${nome}" não encontrado no CRM: os números que dependem dele ficam zerados.`);
  }
  if (e.atendimento && e.atendimento.etapas.length !== 7) avisos.push(`O pipeline Atendimento tem ${e.atendimento.etapas.length} etapas; o funil espera 7 (Recepção … Compareceu).`);
  return { ...e, avisos };
}

/** Etapa mais avançada que a oportunidade já alcançou no pipeline (pela etapa atual e pelo histórico). -1 = nunca esteve. */
function nivel(t: Trilho | null, op: SwOportunidade, eventos: SwEvento[]): number {
  if (!t) return -1;
  let n = t.indice.get(op.etapaId) ?? -1;
  for (const ev of eventos) {
    n = Math.max(n, t.indice.get(ev.etapaId) ?? -1);
    if (ev.etapaAnteriorId) n = Math.max(n, t.indice.get(ev.etapaAnteriorId) ?? -1);
  }
  return n;
}

export type Lead = {
  op: SwOportunidade;
  /** Dia de criação, em horário local. */
  dia: string;
  /** Índice da etapa mais avançada no Atendimento (0 = Recepção). */
  nivel: number;
  orcado: boolean;
  protocolo: boolean;
  receita: number;
  orcamentoAberto: number;
};

export type Analise = { estrutura: Estrutura; leads: Lead[]; porOportunidade: Map<string, SwEvento[]> };

export function analisar(pipelines: SwPipeline[], oportunidades: SwOportunidade[], historico: SwEvento[]): Analise {
  const estrutura = lerEstrutura(pipelines);
  const { atendimento, followup, posvenda, cursos } = estrutura;
  const porOportunidade = new Map<string, SwEvento[]>();
  for (const ev of historico) {
    const lista = porOportunidade.get(ev.oportunidadeId);
    if (lista) lista.push(ev);
    else porOportunidade.set(ev.oportunidadeId, [ev]);
  }
  const eventosDe = (op: SwOportunidade) => porOportunidade.get(op.id) ?? [];
  const ultimaAtendimento = atendimento ? atendimento.etapas.length - 1 : 0;

  const leads: Lead[] = [];
  const porContato = new Map<string, Lead[]>();
  const porId = new Map<string, Lead>();
  for (const op of oportunidades) {
    if (cursos && op.pipelineId === cursos.id) continue;
    const n = nivel(atendimento, op, eventosDe(op));
    const noFollowup = followup !== null && op.pipelineId === followup.id;
    if (n < 0 && !noFollowup) continue;
    const lead: Lead = { op, dia: diaLocal(op.criadaEm), nivel: Math.max(n, 0), orcado: false, protocolo: false, receita: 0, orcamentoAberto: 0 };
    leads.push(lead);
    porId.set(op.id, lead);
    porContato.set(op.contatoId, [...(porContato.get(op.contatoId) ?? []), lead]);
  }

  for (const op of oportunidades) {
    const n = nivel(posvenda, op, eventosDe(op));
    if (n < 0) continue;
    // Dono do pós-venda: a própria oportunidade, se ela veio do Atendimento; senão, o lead mais
    // recente do mesmo contato criado antes dela.
    const dono =
      porId.get(op.id) ??
      (porContato.get(op.contatoId) ?? [])
        .filter((l) => l.op.criadaEm <= op.criadaEm)
        .sort((a, b) => (a.op.criadaEm < b.op.criadaEm ? 1 : -1))[0];
    if (!dono) continue;
    const valor = op.valor ?? 0;
    dono.orcado = true;
    dono.nivel = Math.max(dono.nivel, ultimaAtendimento);
    if (n >= 1 || op.status === "won") {
      dono.protocolo = true;
      dono.receita += valor;
    } else if (op.status === "open") {
      dono.orcamentoAberto += valor;
    }
  }
  return { estrutura, leads, porOportunidade };
}

const dentro = (dia: string, i: Intervalo) => dia >= i.inicio && dia <= i.fim;

const LINHA_ZERADA = {
  investimento: 0, leads: 0, atendimentoIA: 0, qualificados: 0, negociacao: 0, agendados: 0, confirmados: 0,
  compareceram: 0, faltas: 0, orcados: 0, protocolos: 0, receitaProtocolos: 0, consultasPagas: 0, orcamentoAberto: 0,
};

/** Uma linha por campanha (pago) ou origem (orgânico), com o funil por coorte dos leads criados no intervalo. */
export function linhasDoIntervalo(a: Analise, intervalo: Intervalo, meta: SwMetaLinha[]): LinhaOrigem[] {
  const ultima = a.estrutura.atendimento ? a.estrutura.atendimento.etapas.length - 1 : 6;
  const linhas = new Map<string, LinhaOrigem>();
  const linha = (id: string, nome: string, canal: LinhaOrigem["canal"]) => {
    let l = linhas.get(id);
    if (!l) linhas.set(id, (l = { id, nome, canal, ...LINHA_ZERADA }));
    return l;
  };
  for (const lead of a.leads) {
    if (!dentro(lead.dia, intervalo)) continue;
    const o = lead.op.origem;
    const rotulo = o?.rotulo || "Direto / sem origem";
    const l = o?.pago
      ? linha(o.campanhaId ? `campanha:${o.campanhaId}` : `anuncio:${o.anuncioId ?? rotulo}`, o.campanhaNome ?? rotulo, "pago")
      : linha(`origem:${rotulo}`, rotulo, "organico");
    l.leads += 1;
    if (lead.nivel >= 1) l.atendimentoIA += 1;
    if (lead.nivel >= 2) l.qualificados += 1;
    if (lead.nivel >= 3) l.negociacao += 1;
    if (lead.nivel >= 4) l.agendados += 1;
    if (lead.nivel >= 5) l.confirmados += 1;
    if (lead.nivel >= ultima) l.compareceram += 1;
    if (lead.orcado) l.orcados += 1;
    if (lead.protocolo) l.protocolos += 1;
    l.receitaProtocolos += lead.receita;
    l.orcamentoAberto += lead.orcamentoAberto;
  }
  for (const m of meta) {
    const l = linha(`campanha:${m.campanhaId}`, m.campanhaNome, "pago");
    l.investimento = Math.round((l.investimento + m.investimento) * 100) / 100;
  }
  return [...linhas.values()].sort((x, y) => (x.canal === y.canal ? y.leads - x.leads : x.canal === "pago" ? -1 : 1));
}

/** Leads criados por dia no intervalo, um ponto por dia. */
export function tendenciaDeLeads(a: Analise, intervalo: Intervalo): number[] {
  const pontos = Array.from({ length: intervalo.dias }, () => 0);
  const indice = new Map(pontos.map((_, i) => [somarDias(intervalo.inicio, i), i]));
  for (const lead of a.leads) {
    const i = indice.get(lead.dia);
    if (i !== undefined) pontos[i] += 1;
  }
  return pontos;
}

/** Leads que saíram de uma etapa do Follow-up e voltaram ao Atendimento no intervalo (por evento). */
export function followupDoIntervalo(a: Analise, historico: SwEvento[], intervalo: Intervalo): FollowupEtapa[] {
  const { atendimento, followup } = a.estrutura;
  if (!atendimento || !followup) return [];
  const leadDe = new Map(a.leads.map((l) => [l.op.id, l]));
  const etapas = followup.etapas.map((e) => ({ etapa: e.nome, voltaram: 0, fecharam: 0, receita: 0 }));
  const contados = new Set<string>();
  for (const ev of historico) {
    if (!ev.mudouEtapa || !ev.etapaAnteriorId || !dentro(diaLocal(ev.ocorreuEm), intervalo)) continue;
    const de = followup.indice.get(ev.etapaAnteriorId);
    if (de === undefined || !atendimento.indice.has(ev.etapaId)) continue;
    // Cada oportunidade conta uma vez por etapa de onde voltou.
    const chave = `${ev.oportunidadeId}:${de}`;
    if (contados.has(chave)) continue;
    contados.add(chave);
    etapas[de].voltaram += 1;
    const lead = leadDe.get(ev.oportunidadeId);
    if (lead?.protocolo) {
      etapas[de].fecharam += 1;
      etapas[de].receita += lead.receita;
    }
  }
  return etapas;
}

/** Pipeline Cursos por coorte: oportunidades criadas no intervalo que estão nele, e até onde chegaram. */
export function cursosDoIntervalo(a: Analise, oportunidades: SwOportunidade[], intervalo: Intervalo): CursosResumo {
  const t = a.estrutura.cursos;
  if (!t) return { funil: [], porCurso: [], origens: [], cicloMedioDias: null };
  const ultima = t.etapas.length - 1;
  const funil = t.etapas.map((e) => ({ etapa: e.nome, qtd: 0 }));
  const origens = new Map<string, number>();
  let matriculas = 0;
  let receita = 0;
  const ciclos: number[] = [];
  for (const op of oportunidades) {
    if (op.pipelineId !== t.id || !dentro(diaLocal(op.criadaEm), intervalo)) continue;
    const eventos = a.porOportunidade.get(op.id) ?? [];
    const matriculada = op.status === "won" || nivel(t, op, eventos) >= ultima;
    const n = matriculada ? ultima : Math.max(nivel(t, op, eventos), 0);
    for (let i = 0; i <= n; i++) funil[i].qtd += 1;
    const rotulo = op.origem?.rotulo || "Direto / sem origem";
    origens.set(rotulo, (origens.get(rotulo) ?? 0) + 1);
    if (!matriculada) continue;
    matriculas += 1;
    receita += op.valor ?? 0;
    const chegada = eventos.filter((ev) => t.indice.get(ev.etapaId) === ultima).map((ev) => ev.ocorreuEm).sort()[0] ?? (t.indice.get(op.etapaId) === ultima ? op.etapaMudouEm : null);
    if (chegada) ciclos.push((Date.parse(chegada) - Date.parse(op.criadaEm)) / 86_400_000);
  }
  return {
    funil,
    porCurso: matriculas ? [{ curso: "Todos os cursos", matriculas, receita }] : [],
    origens: [...origens].map(([origem, leads]) => ({ origem, leads })).sort((x, y) => y.leads - x.leads),
    cicloMedioDias: ciclos.length ? Math.round(ciclos.reduce((s, c) => s + c, 0) / ciclos.length) : null,
  };
}

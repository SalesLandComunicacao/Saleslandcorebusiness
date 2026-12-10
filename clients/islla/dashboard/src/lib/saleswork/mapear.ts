// Converte as respostas da API de dados do SalesWork no contrato das telas (`DadosDashboard`).
// Funções puras: toda a rede fica em `servidor/dados.ts`.
//
// Convenções do CRM das quais este arquivo depende:
// - Pipelines chamados Atendimento, Follow-up, Pós-venda e Cursos (acentos e maiúsculas não importam).
// - Atendimento com 7 etapas na ordem Recepção → … → Compareceu; Pós-venda com Paciente na 1ª posição
//   e Protocolo fechado na 2ª (as seguintes são ciclos de renovação); Cursos com Matriculada por último.
// - Lead = oportunidade que está ou já esteve no Atendimento (ou está no Follow-up sem ter passado
//   pelo Pós-venda). Quem está ou já esteve no pipeline Cursos conta só na aba Cursos, mesmo que
//   depois tenha sido movida (ex.: perdida e enviada ao Follow-up).
// - Oportunidade que NASCEU no Pós-venda (criada pela automação quando a pessoa comparece) nunca é
//   lead novo se o contato já tem um lead anterior, mesmo que depois volte ao Atendimento: tudo o
//   que acontece com ela conta para o lead de origem.
// - Pós-venda sem lead de origem (paciente antigo que voltou direto, ou histórico perdido) fica fora
//   do funil; o dashboard avisa quantos são e quanto somam.
// - O orçamento e o fechamento ficam na oportunidade de Pós-venda do mesmo contato (a mesma
//   oportunidade movida, ou uma nova criada depois do lead).
// - O VALOR NATIVO da oportunidade de Pós-venda é o valor do orçamento e, depois, da venda. A API
//   não envia campos personalizados: valor guardado só em campo personalizado não é lido.
//   "Orçado" = está no Pós-venda com valor preenchido (ou já fechou).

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
  /** Fechou protocolo, mas a oportunidade está sem valor: a receita dele não aparece. */
  semValor: boolean;
  /** Cada protocolo fechado do lead, com o instante do fechamento (para saber se veio depois de um retorno). */
  fechamentos: { em: number; valor: number }[];
};

export type Analise = {
  estrutura: Estrutura;
  leads: Lead[];
  porOportunidade: Map<string, SwEvento[]>;
  ehCurso: (op: SwOportunidade) => boolean;
  /** Lead ao qual cada oportunidade pertence (ela mesma, ou o lead de origem do contato). */
  donoDe: Map<string, Lead>;
  /** Oportunidades do Pós-venda com valor ou fechadas que ficaram sem lead de origem. */
  semOrigem: { dia: string; valor: number }[];
};

const instante = (iso: string) => Date.parse(iso);
const dentro = (dia: string, i: Intervalo) => dia >= i.inicio && dia <= i.fim;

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

  // Passou pelo pipeline Cursos em algum momento: é contato de curso, não lead de paciente.
  const ehCurso = (op: SwOportunidade) => nivel(cursos, op, eventosDe(op)) >= 0;

  /** Primeira etapa conhecida da oportunidade: a do evento mais antigo ou, sem histórico, a atual. */
  const primeiraEtapa = (op: SwOportunidade) => {
    const primeiro = [...eventosDe(op)].sort((a, b) => instante(a.ocorreuEm) - instante(b.ocorreuEm))[0];
    return primeiro ? (primeiro.etapaAnteriorId ?? primeiro.etapaId) : op.etapaId;
  };

  const leads: Lead[] = [];
  const porContato = new Map<string, Lead[]>();
  const donoDe = new Map<string, Lead>();
  const leadAnterior = (op: SwOportunidade) =>
    (porContato.get(op.contatoId) ?? [])
      .filter((l) => l.op.id !== op.id && instante(l.op.criadaEm) <= instante(op.criadaEm))
      .sort((a, b) => instante(b.op.criadaEm) - instante(a.op.criadaEm))[0];
  const novoLead = (op: SwOportunidade, n: number) => {
    const lead: Lead = { op, dia: diaLocal(op.criadaEm), nivel: Math.max(n, 0), orcado: false, protocolo: false, receita: 0, orcamentoAberto: 0, semValor: false, fechamentos: [] };
    leads.push(lead);
    donoDe.set(op.id, lead);
    porContato.set(op.contatoId, [...(porContato.get(op.contatoId) ?? []), lead]);
  };

  // 1ª passada: quem não nasceu no Pós-venda e está ou esteve no Atendimento (ou está no Follow-up).
  const nascidasNoPosvenda: SwOportunidade[] = [];
  for (const op of oportunidades) {
    if (ehCurso(op)) continue;
    if (posvenda?.indice.has(primeiraEtapa(op))) {
      nascidasNoPosvenda.push(op);
      continue;
    }
    const n = nivel(atendimento, op, eventosDe(op));
    const noFollowup = followup !== null && op.pipelineId === followup.id;
    if (n >= 0 || noFollowup) novoLead(op, n);
  }
  // 2ª passada: nascida no Pós-venda pertence ao lead anterior do contato. Sem lead anterior, só
  // vira lead se depois passou pelo Atendimento (ex.: paciente antigo que voltou a ser atendido).
  // Da mais antiga para a mais nova, para o resultado não depender da ordem em que a API entrega.
  nascidasNoPosvenda.sort((a, b) => instante(a.criadaEm) - instante(b.criadaEm));
  for (const op of nascidasNoPosvenda) {
    const dono = leadAnterior(op);
    if (dono) donoDe.set(op.id, dono);
    else if (nivel(atendimento, op, eventosDe(op)) >= 0) novoLead(op, nivel(atendimento, op, eventosDe(op)));
  }

  const semOrigem: Analise["semOrigem"] = [];
  for (const op of oportunidades) {
    if (ehCurso(op)) continue;
    const n = nivel(posvenda, op, eventosDe(op));
    if (n < 0) continue;
    const valor = op.valor ?? 0;
    const fechou = n >= 1 || op.status === "won";
    const dono = donoDe.get(op.id) ?? leadAnterior(op);
    if (!dono) {
      if (fechou || valor > 0) semOrigem.push({ dia: diaLocal(op.criadaEm), valor });
      continue;
    }
    donoDe.set(op.id, dono);
    // Chegou ao Pós-venda: compareceu, mesmo que o histórico do Atendimento do lead esteja incompleto.
    dono.nivel = Math.max(dono.nivel, ultimaAtendimento);
    if (fechou) {
      dono.orcado = true;
      dono.protocolo = true;
      dono.receita += valor;
      if (valor <= 0) dono.semValor = true;
      // Quando fechou: 1ª chegada a Protocolo fechado (ou adiante); sem histórico, a última mudança de etapa.
      const chegadas = eventosDe(op).filter((e) => (posvenda?.indice.get(e.etapaId) ?? -1) >= 1).map((e) => instante(e.ocorreuEm));
      dono.fechamentos.push({ em: chegadas.length ? Math.min(...chegadas) : instante(op.etapaMudouEm ?? op.criadaEm), valor });
    } else if (valor > 0) {
      // A oportunidade nasce em Paciente quando a pessoa comparece; só vira orçamento com valor.
      dono.orcado = true;
      if (op.status === "open") dono.orcamentoAberto += valor;
    }
  }
  return { estrutura, leads, porOportunidade, ehCurso, donoDe, semOrigem };
}

/** Quantos protocolos fechados da coorte estão sem valor na oportunidade (a receita deles não aparece). */
export const protocolosSemValor = (a: Analise, intervalo: Intervalo) => a.leads.filter((l) => l.semValor && dentro(l.dia, intervalo)).length;

/** Pós-venda criado no intervalo sem lead de origem: quantos são e quanto somam (fica fora do funil). */
export function posvendaSemOrigem(a: Analise, intervalo: Intervalo): { qtd: number; valor: number } {
  const itens = a.semOrigem.filter((o) => dentro(o.dia, intervalo));
  return { qtd: itens.length, valor: itens.reduce((s, o) => s + o.valor, 0) };
}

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

/**
 * Leads que saíram de uma etapa do Follow-up e voltaram ao Atendimento no intervalo (por evento).
 * `fecharam` e `receita` contam só protocolos fechados DEPOIS dessa volta. Contato de curso fica fora.
 */
export function followupDoIntervalo(a: Analise, historico: SwEvento[], intervalo: Intervalo, oportunidades: SwOportunidade[] = []): FollowupEtapa[] {
  const { atendimento, followup } = a.estrutura;
  if (!atendimento || !followup) return [];
  const etapas = followup.etapas.map((e) => ({ etapa: e.nome, voltaram: 0, fecharam: 0, receita: 0 }));
  // Cada lead conta uma vez no intervalo, na etapa de onde voltou por último: assim os totais
  // (contatos recuperados e receita) não contam ninguém em dobro. O retorno de uma oportunidade
  // nascida no Pós-venda conta para o lead de origem dela. Os fechamentos valem a partir da
  // PRIMEIRA volta no intervalo, para não perder a venda de quem voltou mais de uma vez.
  const ultimoRetorno = new Map<string, { de: number; em: number; primeiro: number }>();
  // Oportunidade que tocou o pipeline Cursos em algum evento é contato de curso.
  const cursos = a.estrutura.cursos?.indice;
  const tocouCursos = (e: SwEvento) => Boolean(cursos && (cursos.has(e.etapaId) || (e.etapaAnteriorId !== null && cursos.has(e.etapaAnteriorId))));
  const deCurso = new Set([...a.porOportunidade].filter(([, evs]) => evs.some(tocouCursos)).map(([id]) => id));
  // Sem o evento de entrada em Cursos no histórico, vale a etapa atual da oportunidade.
  for (const op of oportunidades) if (a.ehCurso(op)) deCurso.add(op.id);
  for (const ev of historico) {
    if (deCurso.has(ev.oportunidadeId)) continue;
    if (!ev.mudouEtapa || !ev.etapaAnteriorId || !dentro(diaLocal(ev.ocorreuEm), intervalo)) continue;
    const de = followup.indice.get(ev.etapaAnteriorId);
    if (de === undefined || !atendimento.indice.has(ev.etapaId)) continue;
    const em = instante(ev.ocorreuEm);
    const chave = a.donoDe.get(ev.oportunidadeId)?.op.id ?? ev.oportunidadeId;
    const atual = ultimoRetorno.get(chave);
    const primeiro = Math.min(em, atual?.primeiro ?? em);
    ultimoRetorno.set(chave, !atual || em > atual.em ? { de, em, primeiro } : { ...atual, primeiro });
  }
  const leadPorId = new Map(a.leads.map((l) => [l.op.id, l]));
  for (const [id, { de, primeiro }] of ultimoRetorno) {
    etapas[de].voltaram += 1;
    const depois = (leadPorId.get(id)?.fechamentos ?? []).filter((f) => f.em >= primeiro);
    if (depois.length) {
      etapas[de].fecharam += 1;
      etapas[de].receita += depois.reduce((t, f) => t + f.valor, 0);
    }
  }
  return etapas;
}

/** Pipeline Cursos por coorte: oportunidades criadas no intervalo que estão ou já estiveram nele, e até onde chegaram. */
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
    if (!a.ehCurso(op) || !dentro(diaLocal(op.criadaEm), intervalo)) continue;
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

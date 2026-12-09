// DADOS DE DEMONSTRAÇÃO. Nada aqui é número real da clínica.
// Cards, funil, origens, campanhas e Financeiro saem das linhas brutas abaixo e por isso batem entre si.
// Procedimentos, queixas e "primeira vez" são repartidos a partir dos mesmos totais (pacientesDoPeriodo).
// Motivos de perda, follow-up e cursos têm base própria e acompanham o tamanho do período; na Visão Geral,
// motivos de perda e follow-up acompanham também a fatia de leads do filtro de canal.

import { receita, somar } from "./metrics";
import type {
  Atendimento,
  DadosDashboard,
  Custo,
  CursosResumo,
  FollowupEtapa,
  LinhaOrigem,
  Metas,
  MotivoPerda,
  PacienteCiclo,
  PacienteModelo,
  PrimeiraVezResumo,
  ProcedimentoResumo,
  QueixaResumo,
  ReceitaMes,
  Retencao,
} from "./types";

type Bruta = [
  id: string, nome: string, investimento: number, leads: number, ia: number, qual: number, neg: number,
  agend: number, conf: number, comp: number, faltas: number, orc: number, prot: number,
  receita: number, consultas: number, aberto: number,
];

const PAGO: Bruta[] = [
  ["c1", "Botox Facial · Toxina Botulínica", 864.19, 393, 300, 190, 150, 92, 80, 72, 14, 36, 4, 5200, 20, 14800],
  ["c2", "Preenchimento Labial & Full Face 3D", 525.59, 59, 48, 34, 28, 18, 16, 14, 2, 9, 2, 3900, 4, 9800],
  ["c3", "Bioestimuladores de Colágeno", 476.05, 104, 78, 52, 40, 24, 21, 18, 4, 9, 1, 1400, 5, 6200],
  ["c4", "Lifting Facial · Ultraformer", 411.55, 65, 47, 30, 24, 14, 12, 10, 3, 5, 1, 1520, 3, 3900],
  ["c5", "Avaliação de Harmonização Facial", 319.17, 36, 27, 18, 15, 10, 9, 8, 1, 4, 0, 0, 3, 2800],
  ["c6", "Campanhas de teste", 888.45, 150, 98, 68, 50, 27, 22, 18, 6, 6, 0, 0, 6, 3100],
];

const ORGANICO: Bruta[] = [
  ["o1", "Instagram Dra. Islla", 0, 120, 92, 48, 40, 25, 22, 20, 3, 11, 2, 3100, 5, 7400],
  ["o2", "Instagram The Clinic", 0, 38, 28, 14, 11, 6, 5, 5, 1, 2, 0, 0, 2, 1200],
  ["o3", "Link da bio", 0, 46, 35, 18, 14, 8, 7, 6, 1, 3, 0, 0, 2, 1500],
  ["o4", "Indicação de paciente", 0, 34, 30, 20, 18, 12, 11, 11, 0, 7, 2, 2900, 2, 3600],
  ["o5", "Paciente antigo", 0, 22, 20, 10, 9, 6, 6, 5, 0, 3, 0, 0, 1, 1700],
  ["o6", "Google", 0, 27, 20, 6, 5, 2, 2, 2, 0, 1, 0, 0, 1, 600],
  ["o7", "WhatsApp direto", 0, 12, 9, 2, 2, 1, 1, 1, 0, 0, 0, 0, 0, 0],
];

const paraLinha = (canal: LinhaOrigem["canal"]) => (b: Bruta): LinhaOrigem => ({
  id: b[0], nome: b[1], canal, investimento: b[2], leads: b[3], atendimentoIA: b[4], qualificados: b[5],
  negociacao: b[6], agendados: b[7], confirmados: b[8], compareceram: b[9], faltas: b[10], orcados: b[11],
  protocolos: b[12], receitaProtocolos: b[13], consultasPagas: b[14], orcamentoAberto: b[15],
});

/** Período-base: últimos 30 dias. */
export const LINHAS_BASE: LinhaOrigem[] = [...PAGO.map(paraLinha("pago")), ...ORGANICO.map(paraLinha("organico"))];

export const HOJE = "2026-12-09";

export type ChavePeriodo = "hoje" | "7d" | "14d" | "30d" | "mes" | "mesPassado" | "90d";

export const PERIODOS: { chave: ChavePeriodo; rotulo: string; intervalo: string; dias: number; fator: number; fatorAnterior: number }[] = [
  { chave: "hoje", dias: 1, rotulo: "Hoje", intervalo: "09/12/2026", fator: 0.033, fatorAnterior: 0.03 },
  { chave: "7d", dias: 7, rotulo: "7 dias", intervalo: "03/12/2026 até 09/12/2026", fator: 0.23, fatorAnterior: 0.25 },
  { chave: "14d", dias: 14, rotulo: "14 dias", intervalo: "26/11/2026 até 09/12/2026", fator: 0.47, fatorAnterior: 0.44 },
  { chave: "30d", dias: 30, rotulo: "30 dias", intervalo: "10/11/2026 até 09/12/2026", fator: 1, fatorAnterior: 0.9 },
  { chave: "mes", dias: 9, rotulo: "Este mês", intervalo: "01/12/2026 até 09/12/2026", fator: 0.3, fatorAnterior: 0.28 },
  { chave: "mesPassado", dias: 30, rotulo: "Mês passado", intervalo: "01/11/2026 até 30/11/2026", fator: 1.02, fatorAnterior: 0.88 },
  { chave: "90d", dias: 90, rotulo: "90 dias", intervalo: "11/09/2026 até 09/12/2026", fator: 2.9, fatorAnterior: 2.5 },
];

/** Reescala uma linha para outro período, mantendo o funil coerente. */
export function escalarLinha(l: LinhaOrigem, fator: number): LinhaOrigem {
  const r = (n: number) => Math.round(n * fator);
  const leads = r(l.leads);
  const atendimentoIA = Math.min(r(l.atendimentoIA), leads);
  const qualificados = Math.min(r(l.qualificados), atendimentoIA);
  const negociacao = Math.min(r(l.negociacao), qualificados);
  const agendados = Math.min(r(l.agendados), negociacao);
  const confirmados = Math.min(r(l.confirmados), agendados);
  const compareceram = Math.min(r(l.compareceram), confirmados);
  const faltas = Math.min(r(l.faltas), agendados - compareceram);
  const orcados = Math.min(r(l.orcados), compareceram);
  const protocolos = Math.min(r(l.protocolos), orcados);
  const ticket = l.protocolos ? l.receitaProtocolos / l.protocolos : 0;
  const abertos = l.orcados - l.protocolos;
  const orcMedio = abertos > 0 ? l.orcamentoAberto / abertos : 0;
  return {
    ...l,
    investimento: Math.round(l.investimento * fator * 100) / 100,
    leads,
    atendimentoIA,
    qualificados,
    negociacao,
    agendados,
    confirmados,
    compareceram,
    faltas,
    orcados,
    protocolos,
    receitaProtocolos: Math.round(protocolos * ticket),
    consultasPagas: Math.min(r(l.consultasPagas), compareceram),
    orcamentoAberto: Math.round(Math.max(orcados - protocolos, 0) * orcMedio),
  };
}

/** Reparte um total inteiro proporcionalmente aos pesos (maiores restos), sem perder unidades. */
export function distribuir(total: number, pesos: number[]): number[] {
  const soma = pesos.reduce((s, p) => s + p, 0);
  if (soma === 0) return pesos.map(() => 0);
  const exatos = pesos.map((p) => (p / soma) * total);
  const partes = exatos.map(Math.floor);
  const faltam = total - partes.reduce((s, n) => s + n, 0);
  const ordem = exatos.map((e, i) => ({ i, resto: e - Math.floor(e) })).sort((a, b) => b.resto - a.resto || a.i - b.i);
  for (let k = 0; k < faltam; k++) partes[ordem[k].i] += 1;
  return partes;
}

export function linhasDoPeriodo(chave: ChavePeriodo): { atual: LinhaOrigem[]; anterior: LinhaOrigem[]; fator: number } {
  const p = PERIODOS.find((x) => x.chave === chave)!;
  return {
    atual: LINHAS_BASE.map((l) => escalarLinha(l, p.fator)),
    anterior: LINHAS_BASE.map((l) => escalarLinha(l, p.fatorAnterior)),
    fator: p.fator,
  };
}

/** Metas editáveis pelo admin. CPLQ abaixo de R$ 30: definido pelo Ives em 09/12 (mesmo valor da reunião de 24/11). */
export const METAS_PADRAO: Metas = { cplq: 30, respostaMin: 5 };

export const CUSTOS_FIXOS_PADRAO: Custo[] = [
  { descricao: "CRM Sales Clinic", valor: 600 },
  { descricao: "Gestão de tráfego", valor: 1200 },
  { descricao: "Produção de conteúdo", valor: 800 },
];

/** Série ilustrativa, usada só no minigráfico do card de leads. É fixa: não segue período nem canal, nem soma os leads do card. */
export const TENDENCIA_LEADS = [28, 31, 27, 35, 33, 38, 36, 41, 37, 44, 40, 46];

// ----- Atendimento -----
export const ATENDIMENTO_BASE: Atendimento & { followup: FollowupEtapa[] } = {
  respostaMediaMin: 3.8,
  respostaMedianaMin: 2.6,
  /** Agendamentos feitos por alguém que não a Madu (ex.: a Dra.). */
  agendadosPorOutros: 9,
  followup: [
    { etapa: "D0.1", voltaram: 14, fecharam: 1, receita: 1300 },
    { etapa: "D0.2", voltaram: 8, fecharam: 1, receita: 1150 },
    { etapa: "D3 · ligação", voltaram: 5, fecharam: 1, receita: 1900 },
    { etapa: "D7 · vídeo", voltaram: 3, fecharam: 0, receita: 0 },
    { etapa: "D15", voltaram: 2, fecharam: 0, receita: 0 },
  ],
};

export const MOTIVOS_PERDA_BASE: MotivoPerda[] = [
  { motivo: "Preço / orçamento alto", qtd: 97 },
  { motivo: "Indeciso / adiou o procedimento", qtd: 53 },
  { motivo: "Sem retorno", qtd: 41 },
  { motivo: "Indisponibilidade de agenda", qtd: 28 },
  { motivo: "Escolheu outro profissional", qtd: 8 },
  { motivo: "Outros", qtd: 4 },
];

// ----- Pacientes -----
export const PROCEDIMENTOS_BASE: ProcedimentoResumo[] = [
  { nome: "Toxina botulínica", procurados: 412, fechados: 5, receita: 5600 },
  { nome: "Full Face 3D", procurados: 148, fechados: 2, receita: 5300 },
  { nome: "Preenchimento labial", procurados: 131, fechados: 2, receita: 2400 },
  { nome: "Bioestimulador de colágeno", procurados: 124, fechados: 2, receita: 3200 },
  { nome: "Ultraformer", procurados: 79, fechados: 1, receita: 1520 },
  { nome: "Skinbooster", procurados: 52, fechados: 0, receita: 0 },
];

export const QUEIXAS_BASE: QueixaResumo[] = [
  { queixa: "Linhas da testa", leads: 284, fechados: 4 },
  { queixa: "Bigode chinês", leads: 176, fechados: 3 },
  { queixa: "Olheiras", leads: 158, fechados: 1 },
  { queixa: "Lábios", leads: 149, fechados: 2 },
  { queixa: "Flacidez", leads: 133, fechados: 2 },
  { queixa: "Contorno / mandíbula", leads: 71, fechados: 0 },
];

export const PRIMEIRA_VEZ_BASE: PrimeiraVezResumo[] = [
  { grupo: "Primeira vez", leads: 642, fechados: 5 },
  { grupo: "Já fez procedimento", leads: 464, fechados: 7 },
];

/** Carteira de renovação: não depende do período, e sim da data de hoje. Nomes fictícios. */
export const CARTEIRA: PacienteCiclo[] = [
  { contatoId: "demo-01", nome: "Ana Beatriz L.", ciclo: "Botox 120d", procedimento: "Toxina botulínica", data: "2026-07-28" },
  { contatoId: "demo-02", nome: "Carla M.", ciclo: "Botox 120d", procedimento: "Toxina botulínica", data: "2026-08-14" },
  { contatoId: "demo-03", nome: "Fernanda R.", ciclo: "Botox 120d", procedimento: "Toxina botulínica", data: "2026-08-21" },
  { contatoId: "demo-04", nome: "Juliana P.", ciclo: "Botox 120d", procedimento: "Toxina botulínica", data: "2026-08-29" },
  { contatoId: "demo-05", nome: "Patrícia S.", ciclo: "Botox 120d", procedimento: "Toxina botulínica", data: "2026-09-18" },
  { contatoId: "demo-06", nome: "Renata C.", ciclo: "Botox 120d", procedimento: "Toxina botulínica", data: "2026-09-25" },
  { contatoId: "demo-07", nome: "Luana F.", ciclo: "Botox 120d", procedimento: "Toxina botulínica", data: "2026-10-22" },
  { contatoId: "demo-08", nome: "Marina T.", ciclo: "Botox 120d", procedimento: "Toxina botulínica", data: "2026-10-30" },
  { contatoId: "demo-09", nome: "Beatriz A.", ciclo: "Preenchimento/Full Face 180d", procedimento: "Full Face 3D", data: "2026-06-02" },
  { contatoId: "demo-10", nome: "Camila D.", ciclo: "Preenchimento/Full Face 180d", procedimento: "Preenchimento labial", data: "2026-06-24" },
  { contatoId: "demo-11", nome: "Débora N.", ciclo: "Preenchimento/Full Face 180d", procedimento: "Full Face 3D", data: "2026-07-20" },
  { contatoId: "demo-12", nome: "Larissa V.", ciclo: "Preenchimento/Full Face 180d", procedimento: "Preenchimento de mandíbula", data: "2026-08-17" },
  { contatoId: "demo-13", nome: "Sofia G.", ciclo: "Preenchimento/Full Face 180d", procedimento: "Full Face 3D", data: "2026-09-08" },
  { contatoId: "demo-14", nome: "Helena B.", ciclo: "Tecnologias 180d", procedimento: "Ultraformer", data: "2026-06-30" },
  { contatoId: "demo-15", nome: "Isabela Q.", ciclo: "Tecnologias 180d", procedimento: "Ultraformer", data: "2026-07-27" },
  { contatoId: "demo-16", nome: "Viviane O.", ciclo: "Tecnologias 180d", procedimento: "Ultraformer", data: "2026-09-01" },
];

export const RETENCAO: Retencao = { ciclosVencidos: 22, renovaram: 13, ltvMedio: 3480, pacientesAtivos: 186, comDoisOuMais: 58 };

export const PACIENTE_MODELO_BASE: PacienteModelo = { contatos: 34, agendados: 21, proximoCurso: "2026-12-19" };

// ----- Cursos -----
export const CURSOS_BASE: CursosResumo = {
  funil: [
    { etapa: "Interesse", qtd: 46 },
    { etapa: "Material enviado", qtd: 38 },
    { etapa: "Negociação", qtd: 14 },
    { etapa: "Matriculada", qtd: 4 },
  ],
  porCurso: [
    { curso: "Curso VIP · 2 dias", matriculas: 3, receita: 9000 },
    { curso: "Residência VIP · 5 meses", matriculas: 1, receita: 6000 },
  ],
  cicloMedioDias: 47,
  origens: [
    { origem: "Instagram Dra. Islla", leads: 21 },
    { origem: "Indicação de alunas / profissionais", leads: 11 },
    { origem: "Cursos, mentorias e eventos", leads: 9 },
    { origem: "Link da bio", leads: 5 },
  ],
};

// ----- Financeiro -----
const RECEITA_MESES_FECHADOS: ReceitaMes[] = [
  { mes: "Jan", valor: 19800 }, { mes: "Fev", valor: 21400 }, { mes: "Mar", valor: 23900 }, { mes: "Abr", valor: 22600 },
  { mes: "Mai", valor: 25100 }, { mes: "Jun", valor: 24300 }, { mes: "Jul", valor: 26800 }, { mes: "Ago", valor: 28200 },
  { mes: "Set", valor: 27500 },
];

/**
 * Outubro, novembro e dezembro saem das mesmas linhas dos cards (anterior de "Mês passado", "Mês passado"
 * e "Este mês"). É um artifício da demonstração, para a tela não mostrar dois números para o mesmo mês:
 * com dado real o gráfico é por data de fechamento e os cards são por coorte, e os valores podem diferir.
 */
export function receita12Meses(): ReceitaMes[] {
  const doPeriodo = (c: ChavePeriodo) => receita(somar(linhasDoPeriodo(c).atual));
  const outubro = receita(somar(linhasDoPeriodo("mesPassado").anterior));
  return [...RECEITA_MESES_FECHADOS, { mes: "Out", valor: outubro }, { mes: "Nov", valor: doPeriodo("mesPassado") }, { mes: "Dez", valor: doPeriodo("mes") }];
}

/** Escala contagens das listas auxiliares junto com o período. */
export function escalar<T extends Record<string, unknown>>(itens: T[], fator: number, campos: (keyof T)[]): T[] {
  return itens.map((i) => {
    const novo = { ...i };
    for (const c of campos) novo[c] = Math.round((i[c] as number) * fator) as T[keyof T];
    return novo;
  });
}

/**
 * Procedimentos, queixas e "primeira vez" do período, repartidos a partir dos mesmos totais dos cards
 * (leads, protocolos e receita de protocolos). Assim a aba Pacientes nunca contradiz a Visão Geral.
 */
export function pacientesDoPeriodo(t: Pick<LinhaOrigem, "leads" | "protocolos" | "receitaProtocolos">) {
  const base = somar(LINHAS_BASE);
  const interessados = Math.round((t.leads * PROCEDIMENTOS_BASE.reduce((s, p) => s + p.procurados, 0)) / base.leads);
  const procurados = distribuir(interessados, PROCEDIMENTOS_BASE.map((p) => p.procurados));
  const fechados = distribuir(t.protocolos, PROCEDIMENTOS_BASE.map((p) => p.fechados));
  // receita proporcional aos fechamentos de cada procedimento, pelo ticket de referência dele
  const receitas = distribuir(t.receitaProtocolos, PROCEDIMENTOS_BASE.map((p, i) => (p.fechados ? (fechados[i] * p.receita) / p.fechados : 0)));
  const repartir = <T extends { leads: number; fechados: number }>(itens: T[]) => {
    const leads = distribuir(t.leads, itens.map((i) => i.leads));
    const fech = distribuir(t.protocolos, itens.map((i) => i.fechados));
    return itens.map((i, k) => ({ ...i, leads: leads[k], fechados: fech[k] }));
  };
  return {
    procedimentos: PROCEDIMENTOS_BASE.map((p, i) => ({ nome: p.nome, procurados: procurados[i], fechados: fechados[i], receita: receitas[i] })),
    queixas: repartir(QUEIXAS_BASE),
    primeiraVez: repartir(PRIMEIRA_VEZ_BASE),
  };
}

/** Follow-up do período: quem fechou é sempre parte de quem voltou, e a receita acompanha os fechamentos. */
export function followupDoPeriodo(fator: number) {
  return ATENDIMENTO_BASE.followup.map((f) => {
    const voltaram = Math.round(f.voltaram * fator);
    const fecharam = Math.min(Math.round(f.fecharam * fator), voltaram);
    return { etapa: f.etapa, voltaram, fecharam, receita: f.fecharam ? Math.round((fecharam * f.receita) / f.fecharam) : 0 };
  });
}

/** Pipeline Cursos do período: funil sempre decrescente; matrículas e origens somam os totais do funil. */
export function cursosDoPeriodo(fator: number): CursosResumo {
  let teto = Infinity;
  const funil = CURSOS_BASE.funil.map((e) => {
    teto = Math.min(teto, Math.round(e.qtd * fator));
    return { etapa: e.etapa, qtd: teto };
  });
  const matriculas = distribuir(funil[funil.length - 1].qtd, CURSOS_BASE.porCurso.map((c) => c.matriculas));
  const leads = distribuir(funil[0].qtd, CURSOS_BASE.origens.map((o) => o.leads));
  return {
    funil,
    porCurso: CURSOS_BASE.porCurso.map((c, i) => ({ curso: c.curso, matriculas: matriculas[i], receita: (matriculas[i] * c.receita) / c.matriculas })),
    origens: CURSOS_BASE.origens.map((o, i) => ({ origem: o.origem, leads: leads[i] })),
    cicloMedioDias: funil[funil.length - 1].qtd > 0 ? CURSOS_BASE.cicloMedioDias : null,
  };
}

/**
 * O contrato completo para um período, montado a partir das peças acima. As telas da demonstração
 * consomem as peças direto (para reagir ao filtro de canal); esta função existe para o compilador
 * garantir que o mock cobre `DadosDashboard` e para servir de exemplo de resposta ao Saleswork.
 */
/** "dd/mm/aaaa até dd/mm/aaaa" (ou um dia só) → início e fim em ISO. */
function limites(intervalo: string): { inicio: string; fim: string } {
  const iso = (d: string) => d.split("/").reverse().join("-");
  const [de, ate = de] = intervalo.split(" até ");
  return { inicio: iso(de), fim: iso(ate) };
}

export function dadosDoPeriodo(chave: ChavePeriodo): DadosDashboard {
  const p = PERIODOS.find((x) => x.chave === chave)!;
  const { atual, anterior, fator } = linhasDoPeriodo(chave);
  const t = somar(atual);
  return {
    atualizadoEm: `${HOJE}T11:51:00-03:00`,
    dataReferencia: HOJE,
    linhas: atual,
    linhasAnteriores: anterior,
    // Série fixa de demonstração; no real, um ponto por dia do período.
    tendenciaLeads: TENDENCIA_LEADS,
    atendimento: {
      respostaMediaMin: ATENDIMENTO_BASE.respostaMediaMin,
      respostaMedianaMin: ATENDIMENTO_BASE.respostaMedianaMin,
      agendadosPorOutros: Math.min(Math.round(ATENDIMENTO_BASE.agendadosPorOutros * fator), t.agendados),
    },
    followup: followupDoPeriodo(fator),
    motivosPerda: escalar(MOTIVOS_PERDA_BASE, fator, ["qtd"]),
    ...pacientesDoPeriodo(t),
    carteira: CARTEIRA,
    retencao: RETENCAO,
    pacienteModelo: {
      ...PACIENTE_MODELO_BASE,
      contatos: Math.round(PACIENTE_MODELO_BASE.contatos * fator),
      agendados: Math.round(PACIENTE_MODELO_BASE.agendados * fator),
    },
    cursos: cursosDoPeriodo(fator),
    receitaMensal: receita12Meses(),
    custosFixos: CUSTOS_FIXOS_PADRAO,
    ...limites(p.intervalo),
    dias: p.dias,
    metas: METAS_PADRAO,
  };
}

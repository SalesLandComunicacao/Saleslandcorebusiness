// Fórmulas do dashboard (fonte única para cards, funil e tabelas).
// Funções puras: recebem linhas brutas por campanha/origem e devolvem os indicadores.

import type {
  FaixaRenovacao,
  Gargalo,
  LinhaOrigem,
  NoFunil,
  PacienteCiclo,
  StatusMeta,
  Totais,
} from "./types";

export const VALOR_CONSULTA = 250;
/** Base mínima para uma passagem do funil poder ser apontada como gargalo. */
export const BASE_MINIMA_GARGALO = 20;
/** Só é gargalo a passagem em que menos do que esta fração avança. */
export const LIMITE_GARGALO = 0.7;

const CAMPOS: (keyof Totais)[] = [
  "investimento",
  "leads",
  "atendimentoIA",
  "qualificados",
  "negociacao",
  "agendados",
  "confirmados",
  "compareceram",
  "faltas",
  "orcados",
  "protocolos",
  "receitaProtocolos",
  "consultasPagas",
  "orcamentoAberto",
];

export function dividir(a: number, b: number): number | null {
  return b === 0 ? null : a / b;
}

export function somar(linhas: Totais[]): Totais {
  const t = Object.fromEntries(CAMPOS.map((c) => [c, 0])) as Totais;
  for (const l of linhas) for (const c of CAMPOS) t[c] += l[c];
  t.investimento = Math.round(t.investimento * 100) / 100;
  return t;
}

export const soPago = (linhas: LinhaOrigem[]) => linhas.filter((l) => l.canal === "pago");
export const soOrganico = (linhas: LinhaOrigem[]) => linhas.filter((l) => l.canal === "organico");

export function receita(t: Totais): number {
  return t.receitaProtocolos + t.consultasPagas * VALOR_CONSULTA;
}

export function cpl(linhas: LinhaOrigem[]): number | null {
  const p = somar(soPago(linhas));
  return dividir(p.investimento, p.leads);
}

export function cplq(linhas: LinhaOrigem[]): number | null {
  const p = somar(soPago(linhas));
  return dividir(p.investimento, p.qualificados);
}

export function roas(linhas: LinhaOrigem[]): number | null {
  const p = somar(soPago(linhas));
  return dividir(receita(p), p.investimento);
}

export function roi(linhas: LinhaOrigem[], custosFixos: number): number | null {
  const t = somar(linhas);
  return dividir(receita(t), t.investimento + custosFixos);
}

/**
 * Parte dos custos fixos mensais que cabe ao período: para cada mês que ele toca, custo × dias do
 * período naquele mês ÷ dias do mês. Um mês inteiro vale exatamente o custo mensal.
 */
export function custosDoPeriodo(custoMensal: number, inicio: string, fim: string): number {
  const dia = 86_400_000;
  const fimMs = Date.parse(`${fim}T00:00:00Z`);
  let total = 0;
  for (let t = Date.parse(`${inicio}T00:00:00Z`); t <= fimMs; ) {
    const d = new Date(t);
    const diasDoMes = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    const ultimoDoMes = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), diasDoMes);
    const ate = Math.min(ultimoDoMes, fimMs);
    total += (custoMensal * ((ate - t) / dia + 1)) / diasDoMes;
    t = ultimoDoMes + dia;
  }
  return Math.round(total * 100) / 100;
}

export function noShow(t: Pick<Totais, "faltas" | "compareceram">): number | null {
  return dividir(t.faltas, t.faltas + t.compareceram);
}

/** Presença nas avaliações com data já passada. Complemento do no-show. */
export function showUp(t: Pick<Totais, "faltas" | "compareceram">): number | null {
  return dividir(t.compareceram, t.faltas + t.compareceram);
}

/** Conversão da avaliação: protocolos ÷ compareceram. */
export function conversaoAvaliacao(t: Totais): number | null {
  return dividir(t.protocolos, t.compareceram);
}

/** Conversão ponta a ponta: protocolos ÷ leads. */
export function conversaoLead(t: Totais): number | null {
  return dividir(t.protocolos, t.leads);
}

/** Indicadores de uma campanha (ou do total do pago). */
export function metricasCampanha(t: Totais) {
  return {
    investimento: t.investimento,
    leads: t.leads,
    qualificados: t.qualificados,
    cplq: dividir(t.investimento, t.qualificados),
    protocolos: t.protocolos,
    receita: receita(t),
    roas: dividir(receita(t), t.investimento),
  };
}

export function ticketMedio(t: Totais): number | null {
  return dividir(t.receitaProtocolos, t.protocolos);
}

const ETAPAS: { chave: keyof Totais; rotulo: string }[] = [
  { chave: "leads", rotulo: "Leads captados" },
  { chave: "atendimentoIA", rotulo: "Atendimento I.A" },
  { chave: "qualificados", rotulo: "Qualificados" },
  { chave: "negociacao", rotulo: "Negociação de consulta" },
  { chave: "agendados", rotulo: "Agendados" },
  { chave: "confirmados", rotulo: "Confirmados" },
  { chave: "compareceram", rotulo: "Compareceram" },
  { chave: "orcados", rotulo: "Orçados" },
  { chave: "protocolos", rotulo: "Protocolos fechados" },
];

export function montarFunil(t: Totais): NoFunil[] {
  return ETAPAS.map((e, i) => ({
    chave: e.chave,
    rotulo: e.rotulo,
    qtd: t[e.chave],
    taxa: i === 0 ? null : dividir(t[e.chave], t[ETAPAS[i - 1].chave]),
    valor:
      e.chave === "orcados"
        ? t.orcamentoAberto + t.receitaProtocolos
        : e.chave === "protocolos"
          ? t.receitaProtocolos
          : null,
  }));
}

/** Pior passagem do funil, desde que tenha base suficiente e esteja abaixo do limite. */
export function gargalo(nos: NoFunil[], baseMinima = BASE_MINIMA_GARGALO, limite = LIMITE_GARGALO): Gargalo | null {
  let pior: Gargalo | null = null;
  for (let i = 1; i < nos.length; i++) {
    const taxa = nos[i].taxa;
    if (taxa === null || nos[i - 1].qtd < baseMinima || taxa >= limite) continue;
    if (!pior || taxa < pior.taxa) pior = { de: nos[i - 1].rotulo, para: nos[i].rotulo, taxa, indice: i };
  }
  return pior;
}

/** Abaixo ou na meta: ok. Até 10% acima: no limite. Além disso: acima. Sem valor ou sem meta definida: null. */
export function statusMeta(valor: number | null, meta: number): StatusMeta | null {
  if (valor === null || meta <= 0) return null;
  if (valor <= meta) return "ok";
  return valor <= meta * 1.1 + 1e-9 ? "limite" : "acima";
}

export function variacao(atual: number | null, anterior: number | null): number | null {
  if (atual === null || anterior === null || anterior === 0) return null;
  return (atual - anterior) / anterior;
}

export const DIAS_CICLO: Record<PacienteCiclo["ciclo"], number> = {
  "Botox 120d": 120,
  "Preenchimento/Full Face 180d": 180,
  "Tecnologias 180d": 180,
};

const DIA_MS = 86_400_000;
const utc = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));

/** Dias até o vencimento do ciclo (negativo = já venceu). */
export function diasParaRenovar(p: PacienteCiclo, hojeISO: string): number {
  return Math.round((utc(p.data) + DIAS_CICLO[p.ciclo] * DIA_MS - utc(hojeISO)) / DIA_MS);
}

export function faixaRenovacao(p: PacienteCiclo, hojeISO: string): FaixaRenovacao | null {
  const d = diasParaRenovar(p, hojeISO);
  if (d < 0) return "vencido";
  if (d <= 30) return "30";
  if (d <= 60) return "60";
  if (d <= 90) return "90";
  return null;
}

export type ItemCarteira = PacienteCiclo & { faixa: FaixaRenovacao; dias: number };

/** Pacientes com ciclo vencido ou vencendo em até 90 dias, do mais urgente ao menos urgente. */
export function carteiraDeRenovacao(pacientes: PacienteCiclo[], hojeISO: string): ItemCarteira[] {
  return pacientes
    .flatMap((p) => {
      const faixa = faixaRenovacao(p, hojeISO);
      return faixa ? [{ ...p, faixa, dias: diasParaRenovar(p, hojeISO) }] : [];
    })
    .sort((a, b) => a.dias - b.dias);
}
